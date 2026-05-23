const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, addAddress, deleteAddress } = require('../controllers/userController');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken); // All user routes protected

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/address', addAddress);
router.delete('/address/:index', deleteAddress);

module.exports = router;
