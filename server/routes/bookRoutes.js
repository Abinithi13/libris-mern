const express = require('express');
const {
  getBooks,
  getFeaturedBooks,
  getNewArrivals,
  getGenres,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  checkBookAccess,
  viewBookFile,
  getRecommendations,
} = require('../controllers/bookController');
const { verifyToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// Public routes — ORDER MATTERS: specific before :id
router.get('/featured', getFeaturedBooks);
router.get('/new-arrivals', getNewArrivals);
router.get('/genres', getGenres);
router.get('/', getBooks);
router.get('/:id', getBookById);
router.get('/:id/access', verifyToken, checkBookAccess);
router.get('/:id/view', verifyToken, viewBookFile);
router.get('/:id/recommendations', getRecommendations);

// Admin-only routes
router.post('/', verifyToken, isAdmin, createBook);
router.put('/:id', verifyToken, isAdmin, updateBook);
router.delete('/:id', verifyToken, isAdmin, deleteBook);

module.exports = router;
