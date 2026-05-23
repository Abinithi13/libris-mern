const express = require('express');
const router = express.Router();
const deliveryStaffController = require('../controllers/deliveryStaffController');
const { verifyToken, isDeliveryStaff, isAdmin } = require('../middleware/auth');

// Public routes
router.post('/login', deliveryStaffController.login);

// Admin Routes (Create & List Staff)
router.get('/staff', verifyToken, isAdmin, deliveryStaffController.getAllStaff);
router.post('/staff', verifyToken, isAdmin, deliveryStaffController.createStaff);
router.delete('/staff/:id', verifyToken, isAdmin, deliveryStaffController.deleteStaff);

// Protected Staff routes
router.get('/assigned-orders', verifyToken, isDeliveryStaff, deliveryStaffController.getAssignedOrders);
router.post('/update-status/:orderId', verifyToken, isDeliveryStaff, deliveryStaffController.updateStatus);

module.exports = router;
