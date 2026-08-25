const express = require('express');
const router = express.Router();
const { createMilestone, submitMilestoneWork, approveMilestone, rejectMilestoneWork } = require('../controllers/milestoneController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('CLIENT'), createMilestone);
router.put('/:id/submit', protect, authorize('FREELANCER'), submitMilestoneWork);
router.put('/:id/approve', protect, authorize('CLIENT'), approveMilestone);
router.put('/:id/reject', protect, authorize('CLIENT'), rejectMilestoneWork);

module.exports = router;
