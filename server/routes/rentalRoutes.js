const express = require('express');
const { verifyToken, isAdmin } = require('../middleware/auth');
const {
  checkAvailability,
  createPaymentOrder,
  verifyPayment,
  getRentals,
  getRentalById,
  returnBook,
  getAllRentalsAdmin,
  getOverdueRentalsAdmin
} = require('../controllers/rentalController');

const router = express.Router();

router.use(verifyToken);

router.post('/check-availability', checkAvailability);
router.post('/create-payment-order', createPaymentOrder);
router.post('/verify-payment', verifyPayment);
router.get('/', getRentals);
router.get('/:id', getRentalById);
router.post('/:id/return', returnBook);

// Admin routes
router.get('/admin/all', isAdmin, getAllRentalsAdmin);
router.get('/admin/overdue', isAdmin, getOverdueRentalsAdmin);

module.exports = router;
