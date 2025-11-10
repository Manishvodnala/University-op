const express = require('express');
const router = express.Router();
const feeController = require('../controllers/feeController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken);

// Admin can create fees
router.post('/', checkRole('admin'), feeController.createFee);

// Get fee records
router.get('/student/:student_id', feeController.getStudentFees);
router.get('/stats', checkRole('admin'), feeController.getFeeStats);

// Record payment
router.post('/:id/payment', checkRole('admin'), feeController.recordPayment);

module.exports = router;
