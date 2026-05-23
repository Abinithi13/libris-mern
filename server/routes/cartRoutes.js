const express = require('express');
const { verifyToken } = require('../middleware/auth');
const { getCart, addToCart, removeFromCart, updateQuantity, clearCart } = require('../controllers/cartController');

const router = express.Router();
router.use(verifyToken);

router.get('/', getCart);
router.post('/add', addToCart);
router.put('/update', updateQuantity);
router.delete('/remove/:bookId', removeFromCart);
router.delete('/clear', clearCart);

module.exports = router;
