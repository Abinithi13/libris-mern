const crypto = require('crypto');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Book = require('../models/Book');
const User = require('../models/User');
const pricingController = require('./pricingController');
const razorpay = require('../config/razorpay');
const axios = require('axios');

// POST /api/orders/create-payment-order
const createPaymentOrder = async (req, res, next) => {
  try {
    const { shippingAddress, coinsToUse = 0 } = req.body;
    
    // Get cart
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // Calculate total including GST
    // Physical: 0% GST, eBook: 5% GST
    let subtotal = 0;
    let totalGst = 0;
    let hasPhysical = false;
    
    for (const item of cart.items) {
      const itemPrice = item.price * item.quantity;
      subtotal += itemPrice;
      if (item.isEbook) {
        totalGst += itemPrice * 0.05;
      } else {
        hasPhysical = true;
      }
    }
    
    const deliveryCharge = (hasPhysical && subtotal < 500) ? 40 : 0;
    const cartTotalWithGst = Math.round(subtotal + totalGst + deliveryCharge);
    
    // Check if user has enough coins if requested
    const user = await require('../models/User').findById(req.user.id);
    let finalPayableAmount = cartTotalWithGst;
    
    if (coinsToUse > 0) {
      const spendableCoins = Math.min(user.librisCoins, coinsToUse, cartTotalWithGst);
      finalPayableAmount = cartTotalWithGst - spendableCoins;
    }

    // Create Razorpay order
    let rzpOrder;
    if (process.env.RAZORPAY_KEY_ID === 'rzp_test_your_key_id' || finalPayableAmount <= 0) {
      // Mock order for testing OR 100% coin payment
      rzpOrder = { id: 'order_mock_' + Date.now() };
    } else {
      const options = {
        amount: Math.round(finalPayableAmount * 100), // in paise
        currency: 'INR',
        receipt: `libris_${Date.now()}`
      };
      rzpOrder = await razorpay.orders.create(options);
    }

    res.status(200).json({
      success: true,
      data: {
        razorpayOrderId: rzpOrder.id,
        amount: Math.round(finalPayableAmount * 100), // in paise
        subtotal,
        gst: totalGst,
        cartTotal: cartTotalWithGst,
        coinsUsed: cartTotalWithGst - finalPayableAmount,
        currency: 'INR',
        key: process.env.RAZORPAY_KEY_ID,
        cartItems: cart.items,
        shippingAddress
      }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/orders/verify-payment
const verifyPayment = async (req, res, next) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, shippingAddress, coinsUsed = 0 } = req.body;

    // Verify signature
    if (process.env.RAZORPAY_KEY_ID !== 'rzp_test_your_key_id') {
      const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
      hmac.update(razorpayOrderId + '|' + razorpayPaymentId);
      const generatedSignature = hmac.digest('hex');

      if (generatedSignature !== razorpaySignature) {
        return res.status(400).json({ success: false, message: 'Payment verification failed' });
      }
    } else {
      console.log('Skipping Razorpay signature verification in mock mode');
    }

    // Calculate Order document values with GST
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

    let subtotal = 0;
    let totalGst = 0;
    let hasPhysical = false;
    for (const item of cart.items) {
      const itemPrice = item.price * item.quantity;
      subtotal += itemPrice;
      if (item.isEbook) totalGst += itemPrice * 0.05;
      else hasPhysical = true;
    }
    
    const deliveryCharge = (hasPhysical && subtotal < 500) ? 40 : 0;
    const totalWithGst = Math.round(subtotal + totalGst + deliveryCharge);

    // Apply Bulk Discount
    const bulkDiscountPercentage = await pricingController.calculateBulkDiscount(cart.items, subtotal);
    const bulkDiscountAmount = Math.round(subtotal * (bulkDiscountPercentage / 100));
    
    const finalAmount = totalWithGst - coinsUsed - bulkDiscountAmount;
    const coinsEarned = Math.floor(finalAmount * 0.1); // 10% loyalty coins
 
    const staff = await User.findOne({ role: 'delivery_staff', status: 'active' });

    const order = await Order.create({
      userId: req.user.id,
      items: cart.items,
      subtotal,
      gst: totalGst,
      deliveryCharge,
      totalAmount: totalWithGst,
      discount: bulkDiscountAmount, // Store bulk discount
      finalAmount,
      coinsSpent: coinsUsed,
      coinsEarned: coinsEarned,
      paymentMethod: 'razorpay',
      paymentStatus: 'paid',
      status: 'confirmed',
      razorpayOrderId,
      razorpayPaymentId,
      shippingAddress,
      deliveryStaffId: staff ? staff._id : null,
      deliveryStatus: staff ? 'Assigned' : 'Pending',
      trackingHistory: [
        { status: 'confirmed', comment: 'Order placed and payment verified.' },
        { status: 'Assigned', comment: staff ? `Order automatically assigned to ${staff.name}` : 'Awaiting delivery staff assignment' }
      ]
    });

    // Update User Coins Balance
    await require('../models/User').findByIdAndUpdate(req.user.id, {
      $inc: { librisCoins: coinsEarned - coinsUsed }
    });

    // Reduce stock and update books
    for (const item of cart.items) {
      await Book.findByIdAndUpdate(item.bookId, { $inc: { stock: -item.quantity } });
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(200).json({
      success: true,
      message: 'Order placed successfully',
      data: { order }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders
const getOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const totalOrders = await Order.countDocuments({ userId: req.user.id });
    const orders = await Order.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: {
        orders,
        totalOrders,
        page,
        totalPages: Math.ceil(totalOrders / limit)
      }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Verify owner or admin
    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized access to order' });
    }

    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/admin/all
const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const { status, statusStart, statusEnd, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const totalOrders = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('userId', 'name email')
      .populate('deliveryStaffId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      data: {
        orders,
        totalOrders,
        page: parseInt(page),
        totalPages: Math.ceil(totalOrders / parseInt(limit))
      }
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/orders/admin/:id/status
const updateOrderStatusAdmin = async (req, res, next) => {
  try {
    const { status, comment } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    
    order.status = status;
    order.trackingHistory.push({ status, comment: comment || `Status updated to ${status}` });
    await order.save();
    
    res.status(200).json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

// POST /api/orders/place-cod-order
const placeCodOrder = async (req, res, next) => {
  try {
    const { shippingAddress, coinsToUse = 0 } = req.body;

    // Get cart
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // Calculate total including GST
    let subtotal = 0;
    let totalGst = 0;
    let hasPhysical = false;
    for (const item of cart.items) {
      const itemPrice = item.price * item.quantity;
      subtotal += itemPrice;
      if (item.isEbook) totalGst += itemPrice * 0.05;
      else hasPhysical = true;
    }
    
    const deliveryCharge = (hasPhysical && subtotal < 500) ? 40 : 0;
    const totalWithGst = Math.round(subtotal + totalGst + deliveryCharge);

    // Apply Bulk Discount
    const bulkDiscountPercentage = await pricingController.calculateBulkDiscount(cart.items, subtotal);
    const bulkDiscountAmount = Math.round(subtotal * (bulkDiscountPercentage / 100));

    const user = await require('../models/User').findById(req.user.id);
    const spendableCoins = Math.min(user.librisCoins, coinsToUse, totalWithGst - bulkDiscountAmount);
    const finalAmount = totalWithGst - spendableCoins - bulkDiscountAmount;
    const coinsEarned = Math.floor(finalAmount * 0.1);
 
    const staff = await User.findOne({ role: 'delivery_staff', status: 'active' });

    // Create Order with COD status
    const order = await Order.create({
      userId: req.user.id,
      items: cart.items,
      subtotal,
      gst: totalGst,
      deliveryCharge,
      totalAmount: totalWithGst,
      discount: bulkDiscountAmount, // Store bulk discount
      finalAmount,
      coinsSpent: spendableCoins,
      coinsEarned: coinsEarned,
      paymentMethod: 'cod',
      paymentStatus: 'pending', // To be collected during delivery
      status: 'confirmed',
      shippingAddress,
      deliveryStaffId: staff ? staff._id : null,
      deliveryStatus: staff ? 'Assigned' : 'Pending',
      trackingHistory: [
        { status: 'confirmed', comment: 'Order placed (Cash on Delivery).' },
        { status: 'Assigned', comment: staff ? `Order automatically assigned to ${staff.name}` : 'Awaiting delivery staff assignment' }
      ]
    });

    // Update User Coins Balance
    await require('../models/User').findByIdAndUpdate(req.user.id, {
      $inc: { librisCoins: coinsEarned - spendableCoins }
    });

    // Reduce stock
    for (const item of cart.items) {
      await Book.findByIdAndUpdate(item.bookId, { $inc: { stock: -item.quantity } });
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(200).json({
      success: true,
      message: 'COD Order placed successfully',
      data: { order, coinsEarned }
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/orders/:id/cancel
const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Verify ownership
    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel order in ${order.status} state` });
    }

    // Process Refund for Razorpay
    if (order.paymentMethod === 'razorpay' && order.paymentStatus === 'paid') {
      try {
        if (process.env.RAZORPAY_KEY_ID !== 'rzp_test_your_key_id') {
          await razorpay.payments.refund(order.razorpayPaymentId, {
            amount: order.finalAmount * 100, // full refund
            notes: { reason: 'Customer cancelled' }
          });
        }
        order.paymentStatus = 'refunded';
      } catch (err) {
        console.error('Refund failed:', err);
        // Continue with cancellation but log refund failure
      }
    }

    // Revert Coins
    const user = await require('../models/User').findById(order.userId);
    if (user) {
      user.librisCoins = user.librisCoins + order.coinsSpent - order.coinsEarned;
      await user.save();
    }

    // Restore Stock
    for (const item of order.items) {
      await Book.findByIdAndUpdate(item.bookId, { $inc: { stock: item.quantity } });
    }

    order.status = 'cancelled';
    order.trackingHistory.push({ status: 'cancelled', comment: 'Order cancelled by user/admin.' });
    await order.save();

    res.status(200).json({ success: true, message: 'Order cancelled and refund processed', data: order });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/admin/low-stock
const getLowStockAlerts = async (req, res, next) => {
  try {
    const lowStockBooks = await Book.find({ stock: { $lt: 5 } });
    res.status(200).json({ success: true, data: lowStockBooks });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createPaymentOrder,
  verifyPayment,
  placeCodOrder,
  getOrders,
  getOrderById,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
  cancelOrder,
  getLowStockAlerts
};
