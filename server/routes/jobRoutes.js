const express = require('express');
const router = express.Router();
const { createJobPost, getJobPosts, getJobPostById, updateJobPost, deleteJobPost } = require('../controllers/jobController');
const { submitProposal, getProposalsForJob } = require('../controllers/proposalController');
const { protect, authorize } = require('../middleware/auth');

router.route('/')
  .get(getJobPosts)
  .post(protect, authorize('CLIENT'), createJobPost);

router.route('/:id')
  .get(getJobPostById)
  .put(protect, authorize('CLIENT'), updateJobPost)
  .delete(protect, authorize('CLIENT'), deleteJobPost);

// Proposals for job
router.route('/:id/proposals')
  .get(protect, authorize('CLIENT'), getProposalsForJob)
  .post(protect, authorize('FREELANCER'), submitProposal);

module.exports = router;
