const { JobPost, JobSkill, Skill, User, ClientProfile, Proposal, Contract } = require('../models');
const { Op } = require('sequelize');

// @desc    Create a new job post
// @route   POST /api/projects
// @access  Private (Client)
const createJobPost = async (req, res) => {
  try {
    const { title, description, category, projectType, budget, deadline, experienceLevel, skills, attachments } = req.body;

    if (!title || !description || !category || !budget) {
      return res.status(400).json({ message: 'Title, description, category, and budget are required' });
    }

    const jobPost = await JobPost.create({
      clientId: req.user.id,
      title,
      description,
      category,
      projectType: projectType || 'FIXED',
      budget,
      deadline,
      experienceLevel: experienceLevel || 'INTERMEDIATE',
      attachments: attachments ? JSON.stringify(attachments) : null
    });

    // Update ClientProfile total projects count
    const clientProfile = await ClientProfile.findOne({ where: { userId: req.user.id } });
    if (clientProfile) {
      clientProfile.totalProjectsPosted += 1;
      await clientProfile.save();
    }

    // Attach required skills
    if (Array.isArray(skills)) {
      for (const skillItem of skills) {
        let skillRecord;
        if (typeof skillItem === 'string') {
          [skillRecord] = await Skill.findOrCreate({ where: { name: skillItem.trim() } });
        } else if (skillItem.id) {
          skillRecord = await Skill.findByPk(skillItem.id);
        } else if (skillItem.name) {
          [skillRecord] = await Skill.findOrCreate({ where: { name: skillItem.name.trim() } });
        }

        if (skillRecord) {
          await JobSkill.create({
            jobPostId: jobPost.id,
            skillId: skillRecord.id
          });
        }
      }
    }

    const fullJob = await JobPost.findByPk(jobPost.id, {
      include: [
        { model: Skill, as: 'skills' },
        { model: User, as: 'client', attributes: ['id', 'name', 'email', 'avatar'] }
      ]
    });

    res.status(201).json({ success: true, job: fullJob });
  } catch (error) {
    console.error('Create Job Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Get all jobs with search and filter
// @route   GET /api/projects
// @access  Public
const getJobPosts = async (req, res) => {
  try {
    const { search, category, projectType, experienceLevel, minBudget, maxBudget, skill } = req.query;

    let whereClause = {};

    if (category) {
      whereClause.category = category;
    }
    if (projectType) {
      whereClause.projectType = projectType;
    }
    if (experienceLevel) {
      whereClause.experienceLevel = experienceLevel;
    }
    if (minBudget || maxBudget) {
      whereClause.budget = {};
      if (minBudget) whereClause.budget[Op.gte] = parseFloat(minBudget);
      if (maxBudget) whereClause.budget[Op.lte] = parseFloat(maxBudget);
    }

    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const jobs = await JobPost.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']],
      include: [
        { model: Skill, as: 'skills' },
        { model: User, as: 'client', attributes: ['id', 'name', 'avatar'] },
        { model: Proposal, as: 'proposals', attributes: ['id'] }
      ]
    });

    res.json({ success: true, count: jobs.length, jobs });
  } catch (error) {
    console.error('Get Jobs Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Get single job post by ID
// @route   GET /api/projects/:id
// @access  Public
const getJobPostById = async (req, res) => {
  try {
    const job = await JobPost.findByPk(req.params.id, {
      include: [
        { model: Skill, as: 'skills' },
        { model: User, as: 'client', attributes: ['id', 'name', 'email', 'avatar'], include: [{ model: ClientProfile, as: 'clientProfile' }] },
        { model: Proposal, as: 'proposals', include: [{ model: User, as: 'freelancer', attributes: ['id', 'name', 'avatar'] }] }
      ]
    });

    if (!job) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({ success: true, job });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Update job post
// @route   PUT /api/projects/:id
// @access  Private (Client - Owner)
const updateJobPost = async (req, res) => {
  try {
    const job = await JobPost.findByPk(req.params.id);
    if (!job) return res.status(404).json({ message: 'Project not found' });

    if (job.clientId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to edit this project' });
    }

    const { title, description, category, projectType, budget, deadline, status } = req.body;

    if (title) job.title = title;
    if (description) job.description = description;
    if (category) job.category = category;
    if (projectType) job.projectType = projectType;
    if (budget) job.budget = budget;
    if (deadline) job.deadline = deadline;
    if (status) job.status = status;

    await job.save();

    res.json({ success: true, job });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Delete job post
// @route   DELETE /api/projects/:id
// @access  Private (Client - Owner)
const deleteJobPost = async (req, res) => {
  try {
    const job = await JobPost.findByPk(req.params.id);
    if (!job) return res.status(404).json({ message: 'Project not found' });

    if (job.clientId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this project' });
    }

    await job.destroy();
    res.json({ success: true, message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

module.exports = {
  createJobPost,
  getJobPosts,
  getJobPostById,
  updateJobPost,
  deleteJobPost
};
