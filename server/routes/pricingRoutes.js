const express = require('express');
const router = express.Router();
const pricingController = require('../controllers/pricingController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Public access to view rules (optional, useful for frontend display)
router.get('/', pricingController.getConfigs);

// Admin only management
router.post('/', verifyToken, isAdmin, pricingController.createConfig);
router.put('/:id', verifyToken, isAdmin, pricingController.updateConfig);
router.delete('/:id', verifyToken, isAdmin, pricingController.deleteConfig);

module.exports = router;
