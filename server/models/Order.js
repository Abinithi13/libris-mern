const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [
    {
      bookId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book'
      },
      quantity: Number,
      price: Number,
      title: String,
      coverImage: String
    }
  ],
  subtotal: {
    type: Number,
    required: true
  },
  gst: {
    type: Number,
    default: 0
  },
  deliveryCharge: {
    type: Number,
    default: 0
  },
  totalAmount: {
    type: Number,
    required: true
  },
  discount: {
    type: Number,
    default: 0
  },
  finalAmount: {
    type: Number,
    required: true
  },
  coinsSpent: {
    type: Number,
    default: 0
  },
  coinsEarned: {
    type: Number,
    default: 0
  },
  paymentMethod: {
    type: String,
    default: 'razorpay'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending'
  },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  phonePeTransactionId: String,
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
    default: 'pending'
  },
  shippingAddress: {
    street: String,
    city: String,
    state: String,
    pincode: String,
    phone: String // Added phone to shipping address for delivery partner
  },
  deliveryStaffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  deliveryStatus: {
    type: String,
    enum: ['Pending', 'Assigned', 'Picked Up', 'Out for Delivery', 'Delivered', 'Failed Delivery'],
    default: 'Pending'
  },
  deliveryOtp: {
    type: String
  },
  deliveryProof: {
    type: String // URL to the photo
  },
  deliveryHistory: [
    {
      status: String,
      timestamp: { type: Date, default: Date.now },
      location: String,
      comment: String
    }
  ],
  trackingHistory: [
    {
      status: String,
      timestamp: { type: Date, default: Date.now },
      comment: String
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
