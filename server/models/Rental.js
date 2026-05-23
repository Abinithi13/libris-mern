const mongoose = require('mongoose');

const rentalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bookId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: true
  },
  bookTitle: String,
  bookCover: { type: String, required: true },
  isEbook: { type: Boolean, default: false },
  fileUrl: String,
  rentalStartDate: {
    type: Date,
    required: true
  },
  rentalEndDate: {
    type: Date,
    required: true
  },
  returnedDate: Date,
  rentalDays: {
    type: Number,
    required: true
  },
  pricePerDay: {
    type: Number,
    required: true
  },
  originalRentalCost: Number,
  discountAmount: {
    type: Number,
    default: 0
  },
  totalRentalCost: Number,
  depositAmount: Number,
  gstAmount: {
    type: Number,
    default: 0
  },
  totalPaid: {
    type: Number,
    required: true
  },
  depositRefunded: {
    type: Boolean,
    default: false
  },
  lateFinePerDay: {
    type: Number,
    default: 10
  },
  lateFine: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'returned', 'overdue', 'cancelled'],
    default: 'active'
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Rental', rentalSchema);
