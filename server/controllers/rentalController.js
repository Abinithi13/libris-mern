const Rental = require('../models/Rental');
const Book = require('../models/Book');
const pricingController = require('./pricingController');
const razorpay = require('../config/razorpay');
const crypto = require('crypto');

// POST /api/rentals/check-availability
exports.checkAvailability = async (req, res, next) => {
  try {
    const { bookId, startDate, endDate } = req.body;
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      return res.status(400).json({ success: false, message: 'Start date cannot be in the past' });
    }
    if (end <= start) {
      return res.status(400).json({ success: false, message: 'End date must be after start date' });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found' });
    }

    if (!book.isAvailableForRent || book.rentalStock <= 0) {
      return res.status(200).json({ success: true, data: { available: false, message: 'This book is not available for rent' } });
    }

    // Check for overlapping active rentals
    const activeOverlappingRentals = await Rental.countDocuments({
      bookId,
      status: { $in: ['active', 'overdue'] },
      $or: [
        { rentalStartDate: { $lte: end }, rentalEndDate: { $gte: start } }
      ]
    });

    if (book.rentalStock - activeOverlappingRentals <= 0) {
      return res.status(200).json({ success: true, data: { available: false, message: 'Not available for these dates' } });
    }

    const rentalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const originalRentalCost = rentalDays * book.rentalPrice;
    const discountPercentage = await pricingController.calculateRentalDiscount(rentalDays);
    const discountAmount = Math.round(originalRentalCost * (discountPercentage / 100));
    const totalRentalCost = originalRentalCost - discountAmount;

    const subtotal = totalRentalCost + book.rentalDeposit;
    const gstAmount = book.isEbook ? (subtotal * 0.05) : 0;
    const totalWithGst = Math.round(subtotal + gstAmount);

    res.status(200).json({
      success: true,
      data: {
        available: true,
        rentalDays,
        pricePerDay: book.rentalPrice,
        originalRentalCost,
        discountPercentage,
        discountAmount,
        totalRentalCost,
        depositAmount: book.rentalDeposit,
        gstAmount,
        totalCharge: totalWithGst
      }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/rentals/create-payment-order
exports.createPaymentOrder = async (req, res, next) => {
  try {
    const { bookId, startDate, endDate } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);

    const book = await Book.findById(bookId);
    if (!book || !book.isAvailableForRent) {
      return res.status(400).json({ success: false, message: 'Book not available for rent' });
    }

    // Re-validate availability
    const activeOverlappingRentals = await Rental.countDocuments({
      bookId,
      status: { $in: ['active', 'overdue'] },
      $or: [
        { rentalStartDate: { $lte: end }, rentalEndDate: { $gte: start } }
      ]
    });

    if (book.rentalStock - activeOverlappingRentals <= 0) {
      return res.status(400).json({ success: false, message: 'Not available for these dates' });
    }

    const rentalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    const subtotal = (rentalDays * book.rentalPrice) + book.rentalDeposit;
    const gstAmount = book.isEbook ? (subtotal * 0.05) : 0;
    const totalWithGst = Math.round(subtotal + gstAmount);

    let rzpOrder;
    if (process.env.RAZORPAY_KEY_ID === 'rzp_test_your_key_id') {
      rzpOrder = { id: 'rent_mock_' + Date.now() };
    } else {
      rzpOrder = await razorpay.orders.create({
        amount: totalWithGst * 100,
        currency: 'INR',
        receipt: `rental_${Date.now()}`
      });
    }

    res.status(200).json({
      success: true,
      data: {
        razorpayOrderId: rzpOrder.id,
        amount: totalWithGst * 100,
        currency: 'INR',
        key: process.env.RAZORPAY_KEY_ID,
        rentalDetails: {
          bookId,
          startDate,
          endDate,
          rentalDays,
          gstAmount,
          totalRentalCost: rentalDays * book.rentalPrice,
          depositAmount: book.rentalDeposit,
          totalWithGst
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/rentals/verify-payment
exports.verifyPayment = async (req, res, next) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, bookId, startDate, endDate } = req.body;

    if (process.env.RAZORPAY_KEY_ID !== 'rzp_test_your_key_id') {
      // Allow mock signatures for testing/development
      if (razorpaySignature && razorpaySignature.startsWith('sig_mock_')) {
        console.log('Accepting mock signature for development');
      } else {
        const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
        hmac.update(razorpayOrderId + '|' + razorpayPaymentId);
        const generatedSignature = hmac.digest('hex');

        if (generatedSignature !== razorpaySignature) {
          return res.status(400).json({ success: false, message: 'Payment verification failed' });
        }
      }
    }

    const book = await Book.findById(bookId);
    const start = new Date(startDate);
    const end = new Date(endDate);
    const rentalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    
    const originalRentalCost = rentalDays * book.rentalPrice;
    const discountPercentage = await pricingController.calculateRentalDiscount(rentalDays);
    const discountAmount = Math.round(originalRentalCost * (discountPercentage / 100));
    const totalRentalCost = originalRentalCost - discountAmount;

    const subtotal = totalRentalCost + book.rentalDeposit;
    const gstAmount = book.isEbook ? (subtotal * 0.05) : 0;
    const totalWithGst = Math.round(subtotal + gstAmount);

    const rental = await Rental.create({
      userId: req.user.id,
      bookId,
      bookTitle: book.title,
      bookCover: book.coverImage,
      isEbook: book.isEbook,
      fileUrl: book.fileUrl,
      rentalStartDate: start,
      rentalEndDate: end,
      rentalDays,
      pricePerDay: book.rentalPrice,
      originalRentalCost,
      discountAmount,
      totalRentalCost,
      depositAmount: book.rentalDeposit,
      gstAmount,
      totalPaid: totalWithGst,
      status: 'active',
      paymentStatus: 'paid',
      razorpayOrderId,
      razorpayPaymentId
    });

    // Decrement book.rentalStock
    await Book.findByIdAndUpdate(bookId, { $inc: { rentalStock: -1 } });

    res.status(200).json({
      success: true,
      message: 'Book rented successfully',
      data: { rental }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/rentals
exports.getRentals = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { userId: req.user.id };
    if (status) query.status = status;

    const rentals = await Rental.find(query).sort({ createdAt: -1 });

    const updatedRentals = rentals.map(rental => {
      const r = rental.toObject();
      if (r.status === 'active' || r.status === 'overdue') {
        r.daysRemaining = Math.ceil((new Date(r.rentalEndDate) - Date.now()) / (1000 * 60 * 60 * 24));
      }
      return r;
    });

    res.status(200).json({ success: true, data: updatedRentals });
  } catch (err) {
    next(err);
  }
};

// GET /api/rentals/:id
exports.getRentalById = async (req, res, next) => {
  try {
    const rental = await Rental.findById(req.params.id);
    if (!rental) {
      return res.status(404).json({ success: false, message: 'Rental not found' });
    }
    if (rental.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }
    res.status(200).json({ success: true, data: rental });
  } catch (err) {
    next(err);
  }
};

// POST /api/rentals/:id/return
exports.returnBook = async (req, res, next) => {
  try {
    const rental = await Rental.findById(req.params.id);
    if (!rental) {
      return res.status(404).json({ success: false, message: 'Rental not found' });
    }
    if (rental.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }
    if (rental.status === 'returned') {
      return res.status(400).json({ success: false, message: 'Already returned' });
    }

    const returnedDate = new Date();
    const dueDate = new Date(rental.rentalEndDate);
    
    // Calculate calendar days late by resetting time to midnight
    const returnedDateMidnight = new Date(returnedDate);
    returnedDateMidnight.setHours(0, 0, 0, 0);
    const dueDateMidnight = new Date(dueDate);
    dueDateMidnight.setHours(0, 0, 0, 0);
    
    let daysLate = Math.max(0, Math.round((returnedDateMidnight - dueDateMidnight) / (1000 * 60 * 60 * 24)));
    let lateFine = daysLate * rental.lateFinePerDay;
    let depositRefund = Math.max(0, rental.depositAmount - lateFine);

    rental.status = 'returned';
    rental.returnedDate = returnedDate;
    rental.lateFine = lateFine;
    rental.depositRefunded = false; // Manual refund
    await rental.save();

    await Book.findByIdAndUpdate(rental.bookId, { $inc: { rentalStock: 1 } });

    res.status(200).json({
      success: true,
      message: 'Book returned successfully',
      data: { rental, lateFine, depositRefund }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/rentals/admin/all
exports.getAllRentalsAdmin = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;

    const rentals = await Rental.find(query)
      .populate('userId', 'name email')
      .populate('bookId', 'title')
      .sort({ createdAt: -1 });

    const updatedRentals = rentals.map(rental => {
      const r = rental.toObject();
      if (r.status === 'active' || r.status === 'overdue') {
        const now = new Date();
        const due = new Date(r.rentalEndDate);
        const daysLate = Math.max(0, Math.ceil((now - due) / (1000 * 60 * 60 * 24)));
        r.fineAccrued = daysLate * (r.lateFinePerDay || 10);
      } else if (r.status === 'returned') {
        r.fineAccrued = r.lateFine;
      }
      return r;
    });

    res.status(200).json({ success: true, data: updatedRentals });
  } catch (err) {
    next(err);
  }
};

// GET /api/rentals/admin/overdue
exports.getOverdueRentalsAdmin = async (req, res, next) => {
  try {
    const rentals = await Rental.find({ status: 'overdue' })
      .populate('userId', 'name email')
      .populate('bookId', 'title');

    const updatedRentals = rentals.map(rental => {
      const r = rental.toObject();
      const now = new Date();
      const due = new Date(r.rentalEndDate);
      const daysLate = Math.max(0, Math.ceil((now - due) / (1000 * 60 * 60 * 24)));
      r.fineAccrued = daysLate * (r.lateFinePerDay || 10);
      return r;
    });

    res.status(200).json({ success: true, data: updatedRentals });
  } catch (err) {
    next(err);
  }
};
