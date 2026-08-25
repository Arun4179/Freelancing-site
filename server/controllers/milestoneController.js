const { Milestone, Contract, Payment, Notification, FreelancerProfile, ClientProfile, JobPost } = require('../models');

// @desc    Create milestone for a contract
// @route   POST /api/milestones
// @access  Private (Client)
const createMilestone = async (req, res) => {
  try {
    const { contractId, title, description, amount, deadline } = req.body;

    if (!contractId || !title || !amount) {
      return res.status(400).json({ message: 'Contract ID, title, and amount are required' });
    }

    const contract = await Contract.findByPk(contractId);
    if (!contract) return res.status(404).json({ message: 'Contract not found' });

    if (contract.clientId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const milestone = await Milestone.create({
      contractId,
      title,
      description,
      amount,
      deadline,
      status: 'PENDING'
    });

    // Notify Freelancer
    await Notification.create({
      userId: contract.freelancerId,
      title: 'New Milestone Created',
      message: `A new milestone '${title}' (₹${amount}) was created for your contract.`,
      link: `/contracts/${contractId}`
    });

    res.status(201).json({ success: true, milestone });
  } catch (error) {
    console.error('Create Milestone Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Submit milestone work for client review
// @route   PUT /api/milestones/:id/submit
// @access  Private (Freelancer)
const submitMilestoneWork = async (req, res) => {
  try {
    const { submissionNotes } = req.body;
    const milestone = await Milestone.findByPk(req.params.id, {
      include: [{ model: Contract, as: 'contract' }]
    });

    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });

    if (milestone.contract.freelancerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to submit work for this milestone' });
    }

    milestone.status = 'SUBMITTED';
    milestone.submissionNotes = submissionNotes || 'Work completed and submitted for review.';
    milestone.submittedAt = new Date();
    await milestone.save();

    // Notify Client
    await Notification.create({
      userId: milestone.contract.clientId,
      title: 'Milestone Work Submitted',
      message: `Freelancer submitted work for milestone '${milestone.title}'. Please review and approve.`,
      link: `/contracts/${milestone.contractId}`
    });

    res.json({ success: true, message: 'Work submitted for review', milestone });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Approve milestone work and release payment
// @route   PUT /api/milestones/:id/approve
// @access  Private (Client)
const approveMilestone = async (req, res) => {
  try {
    const milestone = await Milestone.findByPk(req.params.id, {
      include: [{ model: Contract, as: 'contract' }]
    });

    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });

    if (milestone.contract.clientId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to approve this milestone' });
    }

    milestone.status = 'APPROVED';
    milestone.approvedAt = new Date();
    await milestone.save();

    // Update associated payment status to RELEASED
    await Payment.update(
      { status: 'RELEASED' },
      { where: { milestoneId: milestone.id } }
    );

    // Update Freelancer earnings
    const freelancerProfile = await FreelancerProfile.findOne({ where: { userId: milestone.contract.freelancerId } });
    if (freelancerProfile) {
      freelancerProfile.totalEarnings = parseFloat(freelancerProfile.totalEarnings || 0) + parseFloat(milestone.amount);
      await freelancerProfile.save();
    }

    // Update Client spending
    const clientProfile = await ClientProfile.findOne({ where: { userId: milestone.contract.clientId } });
    if (clientProfile) {
      clientProfile.totalSpent = parseFloat(clientProfile.totalSpent || 0) + parseFloat(milestone.amount);
      await clientProfile.save();
    }

    // Check if all milestones in contract are approved
    const allMilestones = await Milestone.findAll({ where: { contractId: milestone.contractId } });
    const allApproved = allMilestones.every(m => m.status === 'APPROVED' || m.status === 'RELEASED');

    if (allApproved) {
      milestone.contract.status = 'COMPLETED';
      await milestone.contract.save();

      // Mark JobPost completed
      await JobPost.update(
        { status: 'COMPLETED' },
        { where: { id: milestone.contract.jobPostId } }
      );
    }

    // Notify Freelancer
    await Notification.create({
      userId: milestone.contract.freelancerId,
      title: 'Milestone Approved & Payment Released!',
      message: `Milestone '${milestone.title}' (₹${milestone.amount}) has been approved and funds released to your wallet.`,
      link: `/contracts/${milestone.contractId}`
    });

    res.json({ success: true, message: 'Milestone approved and payment released', milestone });
  } catch (error) {
    console.error('Approve Milestone Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Reject / Request revision on milestone work
// @route   PUT /api/milestones/:id/reject
// @access  Private (Client)
const rejectMilestoneWork = async (req, res) => {
  try {
    const { feedback } = req.body;
    const milestone = await Milestone.findByPk(req.params.id, {
      include: [{ model: Contract, as: 'contract' }]
    });

    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });
    if (milestone.contract.clientId !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

    milestone.status = 'REJECTED';
    await milestone.save();

    // Notify Freelancer
    await Notification.create({
      userId: milestone.contract.freelancerId,
      title: 'Revision Requested on Milestone',
      message: `Client requested revision for '${milestone.title}'. Feedback: ${feedback || 'Please update submission.'}`,
      link: `/contracts/${milestone.contractId}`
    });

    res.json({ success: true, message: 'Revision requested', milestone });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

module.exports = {
  createMilestone,
  submitMilestoneWork,
  approveMilestone,
  rejectMilestoneWork
};
