const { Review, Contract, User, FreelancerProfile, ClientProfile, Notification } = require('../models');

// @desc    Submit a review after contract completion
// @route   POST /api/reviews
// @access  Private
const createReview = async (req, res) => {
  try {
    const { contractId, overallRating, communicationRating, qualityRating, professionalismRating, comment } = req.body;

    if (!contractId || !overallRating) {
      return res.status(400).json({ message: 'Contract ID and overall rating (1-5) are required' });
    }

    const contract = await Contract.findByPk(contractId);
    if (!contract) return res.status(404).json({ message: 'Contract not found' });

    if (contract.clientId !== req.user.id && contract.freelancerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to review this contract' });
    }

    const reviewerId = req.user.id;
    const revieweeId = req.user.id === contract.clientId ? contract.freelancerId : contract.clientId;

    // Check if review already submitted
    const existingReview = await Review.findOne({ where: { contractId, reviewerId } });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already submitted a review for this contract' });
    }

    const review = await Review.create({
      contractId,
      reviewerId,
      revieweeId,
      overallRating: parseInt(overallRating),
      communicationRating: parseInt(communicationRating || overallRating),
      qualityRating: parseInt(qualityRating || overallRating),
      professionalismRating: parseInt(professionalismRating || overallRating),
      comment
    });

    // Automatically recalculate average rating for reviewee
    const allReviews = await Review.findAll({ where: { revieweeId } });
    const totalScore = allReviews.reduce((sum, r) => sum + r.overallRating, 0);
    const avgRating = Math.round((totalScore / allReviews.length) * 10) / 10;

    // Update Freelancer or Client profile average rating
    const revieweeUser = await User.findByPk(revieweeId);
    if (revieweeUser) {
      if (revieweeUser.role === 'FREELANCER') {
        const freelancerProfile = await FreelancerProfile.findOne({ where: { userId: revieweeId } });
        if (freelancerProfile) {
          freelancerProfile.averageRating = avgRating;
          await freelancerProfile.save();
        }
      } else if (revieweeUser.role === 'CLIENT') {
        const clientProfile = await ClientProfile.findOne({ where: { userId: revieweeId } });
        if (clientProfile) {
          clientProfile.rating = avgRating;
          await clientProfile.save();
        }
      }
    }

    // Notify reviewee
    await Notification.create({
      userId: revieweeId,
      title: 'New Rating & Review Received',
      message: `${req.user.name} gave you a ${overallRating}-star review!`,
      link: `/users/profile`
    });

    res.status(201).json({ success: true, review, avgRating });
  } catch (error) {
    console.error('Create Review Error:', error);
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Get reviews received by a user
// @route   GET /api/reviews/:userId
// @access  Public
const getUserReviews = async (req, res) => {
  try {
    const reviews = await Review.findAll({
      where: { revieweeId: req.params.userId },
      include: [
        { model: User, as: 'reviewer', attributes: ['id', 'name', 'avatar'] },
        { model: Contract, as: 'contract' }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

module.exports = {
  createReview,
  getUserReviews
};
