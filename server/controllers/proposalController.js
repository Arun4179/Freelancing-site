const { Proposal, JobPost, User, Contract, Milestone, Notification, FreelancerProfile } = require('../models');

// @desc    Submit a proposal for a job post
// @route   POST /api/projects/:id/proposals
// @access  Private (Freelancer)
const submitProposal = async (req, res) => {
  try {
    const jobPostId = req.params.id;
    const freelancerId = req.user.id;
    const { coverLetter, proposedPrice, estimatedDays, relevantExperience } = req.body;

    if (!coverLetter || !proposedPrice || !estimatedDays) {
      return res.status(400).json({ message: 'Cover letter, proposed price, and estimated days are required' });
    }

    const job = await JobPost.findByPk(jobPostId);
    if (!job) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (job.status !== 'OPEN') {
      return res.status(400).json({ message: 'This project is no longer accepting proposals' });
    }

    // Check if freelancer already submitted a proposal
    const existingProposal = await Proposal.findOne({ where: { jobPostId, freelancerId } });
    if (existingProposal) {
      return res.status(400).json({ message: 'You have already submitted a proposal for this project' });
    }

    const proposal = await Proposal.create({
      jobPostId,
      freelancerId,
      coverLetter,
      proposedPrice,
      estimatedDays,
      relevantExperience,
      status: 'PENDING'
    });

    // Send notification to Client
    await Notification.create({
      userId: job.clientId,
      title: 'New Proposal Received',
      message: `${req.user.name} submitted a proposal for '${job.title}'`,
      link: `/projects/${job.id}/proposals`
    });

    res.status(201).json({ success: true, proposal });
  } catch (error) {
    console.error('Submit Proposal Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Get proposals for a specific job post
// @route   GET /api/projects/:id/proposals
// @access  Private (Client - Owner)
const getProposalsForJob = async (req, res) => {
  try {
    const jobPostId = req.params.id;
    const job = await JobPost.findByPk(jobPostId);

    if (!job) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const proposals = await Proposal.findAll({
      where: { jobPostId },
      include: [
        {
          model: User,
          as: 'freelancer',
          attributes: ['id', 'name', 'email', 'avatar', 'createdAt'],
          include: [{ model: FreelancerProfile, as: 'freelancerProfile' }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({ success: true, count: proposals.length, proposals });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Get proposals submitted by logged in freelancer
// @route   GET /api/proposals/my
// @access  Private (Freelancer)
const getMyProposals = async (req, res) => {
  try {
    const proposals = await Proposal.findAll({
      where: { freelancerId: req.user.id },
      include: [
        {
          model: JobPost,
          as: 'jobPost',
          include: [{ model: User, as: 'client', attributes: ['id', 'name', 'avatar'] }]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({ success: true, count: proposals.length, proposals });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Accept proposal and automatically generate Contract + Milestones
// @route   PUT /api/proposals/:id/accept
// @access  Private (Client)
const acceptProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findByPk(req.params.id, {
      include: [{ model: JobPost, as: 'jobPost' }]
    });

    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    if (proposal.jobPost.clientId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to accept proposals for this project' });
    }

    // Update proposal status
    proposal.status = 'ACCEPTED';
    await proposal.save();

    // Reject other proposals for the same project
    await Proposal.update(
      { status: 'REJECTED' },
      { where: { jobPostId: proposal.jobPostId, status: 'PENDING' } }
    );

    // Update JobPost status to IN_PROGRESS
    const jobPost = proposal.jobPost;
    jobPost.status = 'IN_PROGRESS';
    await jobPost.save();

    // Automatically Create Contract
    const contract = await Contract.create({
      jobPostId: jobPost.id,
      proposalId: proposal.id,
      clientId: req.user.id,
      freelancerId: proposal.freelancerId,
      totalAmount: proposal.proposedPrice,
      status: 'ACTIVE',
      startDate: new Date()
    });

    // Create Initial Milestone for the full proposed price or milestone breakdown
    await Milestone.create({
      contractId: contract.id,
      title: `Milestone 1: ${jobPost.title} Deliverables`,
      description: `Complete initial project deliverables according to specifications in proposal.`,
      amount: proposal.proposedPrice,
      deadline: new Date(Date.now() + proposal.estimatedDays * 24 * 60 * 60 * 1000),
      status: 'PENDING'
    });

    // Notify Freelancer
    await Notification.create({
      userId: proposal.freelancerId,
      title: 'Proposal Accepted!',
      message: `Your proposal for '${jobPost.title}' was accepted! Contract #${contract.id} created.`,
      link: `/contracts/${contract.id}`
    });

    res.json({ success: true, message: 'Proposal accepted and contract initialized', contract });
  } catch (error) {
    console.error('Accept Proposal Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Reject proposal
// @route   PUT /api/proposals/:id/reject
// @access  Private (Client)
const rejectProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findByPk(req.params.id, {
      include: [{ model: JobPost, as: 'jobPost' }]
    });

    if (!proposal) return res.status(404).json({ message: 'Proposal not found' });
    if (proposal.jobPost.clientId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    proposal.status = 'REJECTED';
    await proposal.save();

    res.json({ success: true, message: 'Proposal rejected', proposal });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

module.exports = {
  submitProposal,
  getProposalsForJob,
  getMyProposals,
  acceptProposal,
  rejectProposal
};
