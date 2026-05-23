const Book = require('../models/Book');
const Order = require('../models/Order');
const Rental = require('../models/Rental');

// GET /api/books — paginated, filtered, sorted
const getBooks = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      genre,
      search,
      sort,
      minPrice,
      maxPrice,
      availableForRent,
      isEbook,
      featured,
      newArrival,
    } = req.query;


    const query = {};

    // Genre filter - only apply if not searching (or user can refine search later)
    // For now, let search be global across all genres
    if (genre && !search) {
      query.genre = { $in: genre.split(',').map((g) => g.trim()) };
    }

    // Search across title and author
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
      ];
    }

    // Price range
    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined) query.price.$gte = Number(minPrice);
      if (maxPrice !== undefined) query.price.$lte = Number(maxPrice);
    }

    // Boolean flags
    if (availableForRent === 'true') query.isAvailableForRent = true;
    if (availableForRent === 'false') query.isAvailableForRent = false;
    if (isEbook === 'true') query.isEbook = true;
    if (isEbook === 'false') query.isEbook = false;
    if (featured === 'true') query.featured = true;

    if (newArrival === 'true') query.newArrival = true;

    // Sort mapping
    let sortOption = {};
    switch (sort) {
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'price-low':
        sortOption = { price: 1 };
        break;
      case 'price-high':
        sortOption = { price: -1 };
        break;
      case 'rating':
        sortOption = { 'ratings.average': -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const [books, totalBooks] = await Promise.all([
      Book.find(query).sort(sortOption).skip(skip).limit(limitNum),
      Book.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalBooks / limitNum);

    return res.status(200).json({
      success: true,
      data: { books, totalBooks, page: pageNum, totalPages },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/books/featured
const getFeaturedBooks = async (req, res, next) => {
  try {
    const books = await Book.find({ featured: true }).limit(8);
    return res.status(200).json({ success: true, data: { books } });
  } catch (err) {
    next(err);
  }
};

// GET /api/books/new-arrivals
const getNewArrivals = async (req, res, next) => {
  try {
    const books = await Book.find({ newArrival: true }).limit(8);
    return res.status(200).json({ success: true, data: { books } });
  } catch (err) {
    next(err);
  }
};

// GET /api/books/genres
const getGenres = async (req, res, next) => {
  try {
    const genres = await Book.distinct('genre');
    return res.status(200).json({ success: true, data: { genres } });
  } catch (err) {
    next(err);
  }
};

// GET /api/books/:id
const getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    return res.status(200).json({ success: true, data: { book } });
  } catch (err) {
    next(err);
  }
};

// POST /api/books  (admin)
const createBook = async (req, res, next) => {
  try {
    const book = await Book.create(req.body);
    return res.status(201).json({ success: true, message: 'Book created', data: { book } });
  } catch (err) {
    next(err);
  }
};

// PUT /api/books/:id  (admin)
const updateBook = async (req, res, next) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    return res.status(200).json({ success: true, message: 'Book updated', data: { book } });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/books/:id  (admin)
const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }
    return res.status(200).json({ success: true, message: 'Book deleted' });
  } catch (err) {
    next(err);
  }
};

// GET /api/books/:id/access
const checkBookAccess = async (req, res, next) => {
  try {
    const bookId = req.params.id;
    const userId = req.user.id;

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });

    // 1. Check if user has bought it
    const order = await Order.findOne({
      userId: userId,
      'items.bookId': bookId,
      status: { $in: ['confirmed', 'shipped', 'delivered'] }
    });

    if (order) {
      return res.status(200).json({ success: true, data: { hasAccess: true, book } });
    }

    // 2. Check if user has an active/overdue rental
    const rental = await Rental.findOne({
      userId: userId,
      bookId: bookId,
      status: { $in: ['active', 'overdue'] }
    });

    if (rental) {
      return res.status(200).json({ success: true, data: { hasAccess: true, book } });
    }

    return res.status(200).json({ success: true, data: { hasAccess: false } });
  } catch (err) {
    next(err);
  }
};

// GET /api/books/:id/recommendations
const getRecommendations = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });

    // Find books with same tags or same genre
    const recommendations = await Book.find({
      _id: { $ne: book._id },
      $or: [
        { genre: { $in: book.genre } },
        { tags: { $in: book.tags } }
      ]
    }).limit(6);

    return res.status(200).json({ success: true, data: { books: recommendations } });
  } catch (err) {
    next(err);
  }
};

const viewBookFile = async (req, res, next) => {
  try {
    const bookId = req.params.id;
    const userId = req.user.id;

    // Verify access again
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });

    const order = await Order.findOne({
      userId: userId,
      'items.bookId': bookId,
      status: { $in: ['confirmed', 'shipped', 'delivered'] }
    });

    const rental = await Rental.findOne({
      userId: userId,
      bookId: bookId,
      status: { $in: ['active', 'overdue'] }
    });

    if (!order && !rental) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Stream the file from its URL (could be S3/local)
    const axios = require('axios');
    const response = await axios({
      method: 'get',
      url: book.fileUrl,
      responseType: 'stream'
    });

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="book.pdf"',
      'Cache-Control': 'no-cache'
    });

    response.data.pipe(res);
  } catch (err) {
    next(err);
  }
};

module.exports = {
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
};
