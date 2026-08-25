const express = require('express');
const router = express.Router();
const { getContracts, getContractById } = require('../controllers/contractController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getContracts);
router.get('/:id', protect, getContractById);

module.exports = router;
