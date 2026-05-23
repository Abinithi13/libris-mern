const express = require('express');
const { verifyToken } = require('../middleware/auth');
const { getWishlist, toggleWishlist, removeFromWishlist } = require('../controllers/wishlistController');

const router = express.Router();
router.use(verifyToken);

router.get('/', getWishlist);
router.post('/add', toggleWishlist);
router.delete('/remove/:bookId', removeFromWishlist);

module.exports = router;
