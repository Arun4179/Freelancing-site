const { User, FreelancerProfile, Skill, FreelancerSkill, PortfolioProject, JobPost, JobSkill, Review } = require('../models');
const { Op } = require('sequelize');

// Helper to calculate match percentage between a freelancer and a job post
const calculateMatchPercentage = (freelancer, jobPost) => {
  let score = 0;

  // 1. Required Skills Match (25%)
  const jobSkillNames = (jobPost.skills || []).map(s => s.name.toLowerCase());
  const freelancerSkillNames = (freelancer.skills || []).map(s => s.name.toLowerCase());

  if (jobSkillNames.length > 0) {
    const matchingSkills = jobSkillNames.filter(s => freelancerSkillNames.includes(s));
    const skillRatio = matchingSkills.length / jobSkillNames.length;
    score += skillRatio * 25;
  } else {
    score += 15; // default baseline if no explicit skills required
  }

  // 2. Category / Tech Stack Compatibility (25%)
  if (jobPost.category && freelancer.skills) {
    const categoryMatches = freelancerSkillNames.some(s => 
      jobPost.category.toLowerCase().includes(s) || s.includes(jobPost.category.toLowerCase())
    );
    score += categoryMatches ? 25 : 15;
  } else {
    score += 20;
  }

  // 3. Experience Level Alignment (20%)
  const expLevels = { ENTRY: 1, INTERMEDIATE: 2, EXPERT: 3 };
  const reqExp = expLevels[jobPost.experienceLevel] || 2;
  const freeExp = expLevels[freelancer.experienceLevel] || 2;

  if (freeExp >= reqExp) {
    score += 20;
  } else if (freeExp === reqExp - 1) {
    score += 12;
  } else {
    score += 5;
  }

  // 4. Freelancer Rating Score (15%)
  const rating = freelancer.averageRating || 5.0;
  score += (rating / 5.0) * 15;

  // 5. Portfolio Completeness (10%)
  const portfolioCount = (freelancer.portfolioProjects || []).length;
  if (portfolioCount >= 3) score += 10;
  else if (portfolioCount > 0) score += portfolioCount * 3.3;
  else score += 2;

  // 6. Availability (5%)
  if (freelancer.availabilityStatus === 'AVAILABLE') score += 5;
  else if (freelancer.availabilityStatus === 'BUSY') score += 2;

  return Math.min(100, Math.round(score));
};

// @desc    Get all freelancers with search, skill, and experience filters
// @route   GET /api/freelancers
// @access  Public
const getFreelancers = async (req, res) => {
  try {
    const { search, skill, experience, availability, minRate, maxRate, jobId } = req.query;

    let whereClause = {};
    let freelancerWhere = {};

    if (experience) {
      freelancerWhere.experienceLevel = experience;
    }
    if (availability) {
      freelancerWhere.availabilityStatus = availability;
    }
    if (minRate || maxRate) {
      freelancerWhere.hourlyRate = {};
      if (minRate) freelancerWhere.hourlyRate[Op.gte] = parseFloat(minRate);
      if (maxRate) freelancerWhere.hourlyRate[Op.lte] = parseFloat(maxRate);
    }

    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { bio: { [Op.like]: `%${search}%` } }
      ];
    }

    let freelancers = await User.findAll({
      where: { role: 'FREELANCER', ...whereClause },
      attributes: { exclude: ['password'] },
      include: [
        {
          model: FreelancerProfile,
          as: 'freelancerProfile',
          where: Object.keys(freelancerWhere).length ? freelancerWhere : undefined,
          include: [
            { model: Skill, as: 'skills' },
            { model: PortfolioProject, as: 'portfolioProjects' }
          ]
        }
      ]
    });

    // If job Id is provided, run Smart Match calculation & sort by highest match
    let targetJob = null;
    if (jobId) {
      targetJob = await JobPost.findByPk(jobId, {
        include: [{ model: Skill, as: 'skills' }]
      });
    }

    const formattedList = freelancers.map(f => {
      const fData = f.toJSON();
      const profile = fData.freelancerProfile || {};
      
      let matchScore = 85;
      if (targetJob && profile) {
        matchScore = calculateMatchPercentage(profile, targetJob);
      } else if (profile.averageRating) {
        matchScore = Math.min(98, Math.round(75 + profile.averageRating * 4 + (profile.portfolioProjects?.length || 0) * 2));
      }

      return {
        ...fData,
        matchScore
      };
    });

    // Sort by match score descending
    formattedList.sort((a, b) => b.matchScore - a.matchScore);

    res.json({ success: true, count: formattedList.length, freelancers: formattedList });
  } catch (error) {
    console.error('Get Freelancers Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Get single freelancer profile by User ID
// @route   GET /api/freelancers/:id
// @access  Public
const getFreelancerById = async (req, res) => {
  try {
    const freelancer = await User.findOne({
      where: { id: req.params.id, role: 'FREELANCER' },
      attributes: { exclude: ['password'] },
      include: [
        {
          model: FreelancerProfile,
          as: 'freelancerProfile',
          include: [
            { model: Skill, as: 'skills' },
            { model: PortfolioProject, as: 'portfolioProjects' }
          ]
        },
        {
          model: Review,
          as: 'receivedReviews',
          include: [{ model: User, as: 'reviewer', attributes: ['id', 'name', 'avatar'] }]
        }
      ]
    });

    if (!freelancer) {
      return res.status(404).json({ message: 'Freelancer not found' });
    }

    res.json({ success: true, freelancer });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Add portfolio project for freelancer
// @route   POST /api/freelancers/portfolio
// @access  Private (Freelancer)
const addPortfolioProject = async (req, res) => {
  try {
    const freelancerProfile = await FreelancerProfile.findOne({ where: { userId: req.user.id } });
    if (!freelancerProfile) {
      return res.status(404).json({ message: 'Freelancer profile not found' });
    }

    const { title, description, projectUrl, imageUrl, skillsUsed, completionDate } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Title is required for portfolio item' });
    }

    const portfolio = await PortfolioProject.create({
      freelancerProfileId: freelancerProfile.id,
      title,
      description,
      projectUrl,
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
      skillsUsed,
      completionDate
    });

    res.status(201).json({ success: true, portfolio });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Delete portfolio project
// @route   DELETE /api/freelancers/portfolio/:id
// @access  Private (Freelancer)
const deletePortfolioProject = async (req, res) => {
  try {
    const freelancerProfile = await FreelancerProfile.findOne({ where: { userId: req.user.id } });
    if (!freelancerProfile) return res.status(404).json({ message: 'Freelancer profile not found' });

    const portfolio = await PortfolioProject.findOne({
      where: { id: req.params.id, freelancerProfileId: freelancerProfile.id }
    });

    if (!portfolio) {
      return res.status(404).json({ message: 'Portfolio item not found' });
    }

    await portfolio.destroy();
    res.json({ success: true, message: 'Portfolio project removed' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

module.exports = {
  getFreelancers,
  getFreelancerById,
  addPortfolioProject,
  deletePortfolioProject,
  calculateMatchPercentage
};
