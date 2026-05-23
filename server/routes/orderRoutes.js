const express = require('express');
const { verifyToken, isAdmin } = require('../middleware/auth');
const {
  createPaymentOrder,
  verifyPayment,
  placeCodOrder,
  getOrders,
  getOrderById,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  cancelOrder,
  getLowStockAlerts
} = require('../controllers/orderController');

const router = express.Router();

router.use(verifyToken);

router.post('/create-payment-order', createPaymentOrder);
router.post('/place-cod-order', placeCodOrder);
router.post('/verify-payment', verifyPayment);
router.get('/', getOrders);
router.get('/:id', getOrderById);
router.post('/:id/cancel', cancelOrder);

// Admin routes
router.get('/admin/all', isAdmin, getAllOrdersAdmin);
router.get('/admin/low-stock', isAdmin, getLowStockAlerts);
router.put('/admin/:id/status', isAdmin, updateOrderStatusAdmin);

module.exports = router;
