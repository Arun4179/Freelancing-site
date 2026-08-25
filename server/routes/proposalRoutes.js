const express = require('express');
const router = express.Router();
const { getMyProposals, acceptProposal, rejectProposal } = require('../controllers/proposalController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my', protect, authorize('FREELANCER'), getMyProposals);
router.put('/:id/accept', protect, authorize('CLIENT'), acceptProposal);
router.put('/:id/reject', protect, authorize('CLIENT'), rejectProposal);

module.exports = router;
