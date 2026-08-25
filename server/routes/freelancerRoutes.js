const express = require('express');
const router = express.Router();
const { getFreelancers, getFreelancerById, addPortfolioProject, deletePortfolioProject } = require('../controllers/freelancerController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getFreelancers);
router.get('/:id', getFreelancerById);
router.post('/portfolio', protect, authorize('FREELANCER'), addPortfolioProject);
router.delete('/portfolio/:id', protect, authorize('FREELANCER'), deletePortfolioProject);

module.exports = router;
