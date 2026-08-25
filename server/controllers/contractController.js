const { Contract, JobPost, User, Milestone, Payment, Review, Proposal, FreelancerProfile, ClientProfile } = require('../models');
const { Op } = require('sequelize');

// @desc    Get contracts for logged in user
// @route   GET /api/contracts
// @access  Private
const getContracts = async (req, res) => {
  try {
    let whereClause = {};

    if (req.user.role === 'CLIENT') {
      whereClause.clientId = req.user.id;
    } else {
      whereClause.freelancerId = req.user.id;
    }

    const contracts = await Contract.findAll({
      where: whereClause,
      include: [
        { model: JobPost, as: 'jobPost' },
        { model: User, as: 'client', attributes: ['id', 'name', 'avatar', 'email'] },
        { model: User, as: 'freelancer', attributes: ['id', 'name', 'avatar', 'email'] },
        { model: Milestone, as: 'milestones' }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({ success: true, count: contracts.length, contracts });
  } catch (error) {
    console.error('Get Contracts Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Get single contract details by ID
// @route   GET /api/contracts/:id
// @access  Private
const getContractById = async (req, res) => {
  try {
    const contract = await Contract.findByPk(req.params.id, {
      include: [
        { model: JobPost, as: 'jobPost' },
        { model: User, as: 'client', attributes: ['id', 'name', 'avatar', 'email'], include: [{ model: ClientProfile, as: 'clientProfile' }] },
        { model: User, as: 'freelancer', attributes: ['id', 'name', 'avatar', 'email'], include: [{ model: FreelancerProfile, as: 'freelancerProfile' }] },
        { model: Milestone, as: 'milestones', order: [['id', 'ASC']] },
        { model: Payment, as: 'payments' },
        { model: Review, as: 'reviews' }
      ]
    });

    if (!contract) {
      return res.status(404).json({ message: 'Contract not found' });
    }

    // Check authorization (client or freelancer on this contract)
    if (contract.clientId !== req.user.id && contract.freelancerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to view this contract' });
    }

    res.json({ success: true, contract });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

module.exports = {
  getContracts,
  getContractById
};
