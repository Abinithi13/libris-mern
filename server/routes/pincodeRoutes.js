const express = require('express');
const router = express.Router();
const pincodeController = require('../controllers/pincodeController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Public
router.get('/check/:code', pincodeController.checkPincode);

// Admin
router.get('/', verifyToken, isAdmin, pincodeController.getAllPincodes);
router.post('/', verifyToken, isAdmin, pincodeController.addPincode);
router.delete('/:id', verifyToken, isAdmin, pincodeController.deletePincode);
router.put('/:id/toggle', verifyToken, isAdmin, pincodeController.togglePincode);

module.exports = router;
