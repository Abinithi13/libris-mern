const Wishlist = require('../models/Wishlist');
const Book = require('../models/Book');

// GET /api/wishlist
const getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ userId: req.user.id }).populate('books.bookId');
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: req.user.id, books: [] });
    }
    res.status(200).json({ success: true, data: wishlist });
  } catch (err) {
    next(err);
  }
};

// POST /api/wishlist/add (Toggle)
const toggleWishlist = async (req, res, next) => {
  try {
    const { bookId } = req.body;
    let wishlist = await Wishlist.findOne({ userId: req.user.id });
    if (!wishlist) wishlist = new Wishlist({ userId: req.user.id, books: [] });

    const existingIndex = wishlist.books.findIndex(b => b.bookId.toString() === bookId);
    let added = false;

    if (existingIndex > -1) {
      wishlist.books.splice(existingIndex, 1);
    } else {
      const book = await Book.findById(bookId);
      if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
      
      wishlist.books.push({
        bookId,
        title: book.title,
        coverImage: book.coverImage,
        price: book.price
      });
      added = true;
    }

    await wishlist.save();
    res.status(200).json({ 
      success: true, 
      message: added ? 'Added to wishlist' : 'Removed from wishlist',
      data: wishlist 
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/wishlist/remove/:bookId
const removeFromWishlist = async (req, res, next) => {
  try {
    const { bookId } = req.params;
    let wishlist = await Wishlist.findOne({ userId: req.user.id });
    if (wishlist) {
      wishlist.books = wishlist.books.filter(b => b.bookId.toString() !== bookId);
      await wishlist.save();
    }
    res.status(200).json({ success: true, data: wishlist });
  } catch (err) {
    next(err);
  }
};

module.exports = { getWishlist, toggleWishlist, removeFromWishlist };
