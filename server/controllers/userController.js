const { User, ClientProfile, FreelancerProfile, Skill, FreelancerSkill, PortfolioProject } = require('../models');

// @desc    Get user profile by ID or current logged in user
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: ClientProfile, as: 'clientProfile' },
        { 
          model: FreelancerProfile, 
          as: 'freelancerProfile',
          include: [
            { model: Skill, as: 'skills' },
            { model: PortfolioProject, as: 'portfolioProjects' }
          ]
        }
      ]
    });

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Update user profile & role specific profiles
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const { name, bio, phone, avatar, clientData, freelancerData, skills } = req.body;

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (phone !== undefined) user.phone = phone;
    if (avatar) user.avatar = avatar;
    await user.save();

    if (user.role === 'CLIENT' && clientData) {
      let clientProfile = await ClientProfile.findOne({ where: { userId: user.id } });
      if (!clientProfile) {
        clientProfile = await ClientProfile.create({ userId: user.id });
      }
      if (clientData.companyName !== undefined) clientProfile.companyName = clientData.companyName;
      if (clientData.website !== undefined) clientProfile.website = clientData.website;
      if (clientData.industry !== undefined) clientProfile.industry = clientData.industry;
      await clientProfile.save();
    }

    if (user.role === 'FREELANCER' && freelancerData) {
      let freelancerProfile = await FreelancerProfile.findOne({ where: { userId: user.id } });
      if (!freelancerProfile) {
        freelancerProfile = await FreelancerProfile.create({ userId: user.id });
      }

      if (freelancerData.title !== undefined) freelancerProfile.title = freelancerData.title;
      if (freelancerData.bio !== undefined) freelancerProfile.bio = freelancerData.bio;
      if (freelancerData.hourlyRate !== undefined) freelancerProfile.hourlyRate = freelancerData.hourlyRate;
      if (freelancerData.experienceLevel !== undefined) freelancerProfile.experienceLevel = freelancerData.experienceLevel;
      if (freelancerData.availabilityStatus !== undefined) freelancerProfile.availabilityStatus = freelancerData.availabilityStatus;
      if (freelancerData.location !== undefined) freelancerProfile.location = freelancerData.location;
      if (freelancerData.githubUrl !== undefined) freelancerProfile.githubUrl = freelancerData.githubUrl;
      if (freelancerData.linkedinUrl !== undefined) freelancerProfile.linkedinUrl = freelancerData.linkedinUrl;
      if (freelancerData.portfolioUrl !== undefined) freelancerProfile.portfolioUrl = freelancerData.portfolioUrl;

      // Recalculate profile completion
      let score = 40; // Base score for account
      if (freelancerProfile.title) score += 10;
      if (freelancerProfile.bio && freelancerProfile.bio.length > 20) score += 15;
      if (freelancerProfile.hourlyRate) score += 10;
      if (freelancerProfile.githubUrl || freelancerProfile.portfolioUrl) score += 10;
      if (skills && skills.length > 0) score += 15;
      freelancerProfile.profileCompletion = Math.min(100, score);

      await freelancerProfile.save();

      // Update skills if provided
      if (Array.isArray(skills)) {
        await FreelancerSkill.destroy({ where: { freelancerProfileId: freelancerProfile.id } });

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
            await FreelancerSkill.create({
              freelancerProfileId: freelancerProfile.id,
              skillId: skillRecord.id,
              experienceYears: skillItem.experienceYears || 2
            });
          }
        }
      }
    }

    const updatedUser = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: ClientProfile, as: 'clientProfile' },
        { 
          model: FreelancerProfile, 
          as: 'freelancerProfile',
          include: [
            { model: Skill, as: 'skills' },
            { model: PortfolioProject, as: 'portfolioProjects' }
          ]
        }
      ]
    });

    res.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile
};
