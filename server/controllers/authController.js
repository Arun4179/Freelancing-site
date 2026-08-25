const jwt = require('jsonwebtoken');
const { User, ClientProfile, FreelancerProfile, Skill } = require('../models');

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_jwt_key_freelance_2026', {
    expiresIn: '30d'
  });
};

// @desc    Register a new user (Client or Freelancer)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Please provide all required fields: name, email, password, role' });
    }

    if (!['CLIENT', 'FREELANCER'].includes(role.toUpperCase())) {
      return res.status(400).json({ message: 'Role must be either CLIENT or FREELANCER' });
    }

    const normalizedRole = role.toUpperCase();
    const userExists = await User.findOne({ where: { email } });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: normalizedRole
    });

    if (normalizedRole === 'CLIENT') {
      await ClientProfile.create({
        userId: user.id,
        companyName: `${name}'s Organization`,
        industry: 'Technology'
      });
    } else if (normalizedRole === 'FREELANCER') {
      await FreelancerProfile.create({
        userId: user.id,
        title: 'Full Stack Web Developer',
        bio: 'Experienced developer ready to build high quality solutions.',
        hourlyRate: 35.00,
        experienceLevel: 'INTERMEDIATE',
        availabilityStatus: 'AVAILABLE'
      });
    }

    const token = generateToken(user.id);

    const fullUser = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: ClientProfile, as: 'clientProfile' },
        { model: FreelancerProfile, as: 'freelancerProfile' }
      ]
    });

    res.status(201).json({
      success: true,
      token,
      user: fullUser
    });
  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({ message: error.message || 'Server Error during registration' });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please enter email and password' });
    }

    const user = await User.findOne({ where: { email } });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user.id);

    const fullUser = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] },
      include: [
        { model: ClientProfile, as: 'clientProfile' },
        { model: FreelancerProfile, as: 'freelancerProfile' }
      ]
    });

    res.json({
      success: true,
      token,
      user: fullUser
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ message: error.message || 'Server Error during login' });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe
};
