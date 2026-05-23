const Cart = require('../models/Cart');
const Book = require('../models/Book');

// GET /api/cart
const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id }).populate('items.bookId');
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id, items: [] });
    }
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

// POST /api/cart/add
const addToCart = async (req, res, next) => {
  try {
    const { bookId, quantity = 1 } = req.body;
    
    // Check stock
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    
    if (book.stock < quantity) {
      return res.status(400).json({ success: false, message: 'Not enough stock available' });
    }

    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) cart = new Cart({ userId: req.user.id, items: [] });
    
    const existingIndex = cart.items.findIndex(i => i.bookId.toString() === bookId);
    
    if (existingIndex > -1) {
      // Check stock for total final quantity
      const newQty = cart.items[existingIndex].quantity + quantity;
      if (book.stock < newQty) {
        return res.status(400).json({ success: false, message: 'Not enough stock available' });
      }
      cart.items[existingIndex].quantity = newQty;
      cart.items[existingIndex].price = book.price;
      cart.items[existingIndex].isEbook = book.isEbook;
    } else {
      cart.items.push({ 
        bookId, 
        quantity, 
        price: book.price, 
        title: book.title, 
        coverImage: book.coverImage,
        isEbook: book.isEbook
      });
    }
    
    cart.updatedAt = Date.now();
    await cart.save();
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

// PUT /api/cart/update
const updateQuantity = async (req, res, next) => {
  try {
    const { bookId, quantity } = req.body;
    let cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    if (quantity <= 0) {
      cart.items = cart.items.filter(i => i.bookId.toString() !== bookId);
    } else {
      const book = await Book.findById(bookId);
      if (book && book.stock < quantity) {
        return res.status(400).json({ success: false, message: 'Not enough stock' });
      }
      const existing = cart.items.find(i => i.bookId.toString() === bookId);
      if (existing) existing.quantity = quantity;
    }
    
    cart.updatedAt = Date.now();
    await cart.save();
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cart/remove/:bookId
const removeFromCart = async (req, res, next) => {
  try {
    const { bookId } = req.params;
    let cart = await Cart.findOne({ userId: req.user.id });
    if (cart) {
      cart.items = cart.items.filter(i => i.bookId.toString() !== bookId);
      cart.updatedAt = Date.now();
      await cart.save();
    }
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/cart/clear
const clearCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ userId: req.user.id });
    if (cart) {
      cart.items = [];
      cart.updatedAt = Date.now();
      await cart.save();
    }
    res.status(200).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCart, addToCart, removeFromCart, updateQuantity, clearCart };
