const DeliveryPartner = require('../models/DeliveryPartner');
const Order = require('../models/Order');
const jwt = require('jsonwebtoken');

// Helper: generate tokens
const generateTokens = (partner) => {
  const payload = { id: partner._id, role: 'delivery_partner', email: partner.email };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '1h',
  });

  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
  });

  return { accessToken, refreshToken };
};

// Helper: set refresh token cookie
const setRefreshCookie = (res, refreshToken) => {
  res.cookie('partnerRefreshToken', refreshToken, {
    httpOnly: true,
    secure: false, // set to true in production
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

// POST /api/delivery/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const partner = await DeliveryPartner.findOne({ email: email.toLowerCase() });

    if (!partner || !(await partner.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const { accessToken, refreshToken } = generateTokens(partner);
    setRefreshCookie(res, refreshToken);

    res.status(200).json({
      success: true,
      data: {
        partner: {
          _id: partner._id,
          name: partner.name,
          email: partner.email,
          role: 'delivery_partner',
        },
        accessToken,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/delivery/profile
exports.getProfile = async (req, res, next) => {
  try {
    const partner = await DeliveryPartner.findById(req.user.id).select('-password');
    res.status(200).json({ success: true, data: partner });
  } catch (err) {
    next(err);
  }
};

// GET /api/delivery/assigned-orders
exports.getAssignedOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      deliveryPartnerId: req.user.id,
      deliveryStatus: { $in: ['Assigned', 'Picked Up', 'Out for Delivery'] }
    }).populate('userId', 'name email phone');
    
    res.status(200).json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};

// GET /api/delivery/available-tasks (Tasks not yet assigned)
exports.getAvailableTasks = async (req, res, next) => {
  try {
    const orders = await Order.find({
      deliveryStatus: 'Pending',
      status: 'confirmed'
    }).populate('userId', 'name email');
    
    res.status(200).json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};

// POST /api/delivery/accept-task/:orderId
exports.acceptTask = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    
    if (order.deliveryStatus !== 'Pending') {
      return res.status(400).json({ success: false, message: 'Task already assigned or processed' });
    }

    order.deliveryPartnerId = req.user.id;
    order.deliveryStatus = 'Assigned';
    order.deliveryHistory.push({
      status: 'Assigned',
      comment: `Task accepted by ${req.user.email}`
    });
    
    // Sync with customer tracking history
    order.trackingHistory.push({
      status: 'Delivery Partner Assigned',
      comment: 'A delivery partner has been assigned to your order and will pick it up soon.',
      timestamp: new Date()
    });
    
    await order.save();
    res.status(200).json({ success: true, message: 'Task accepted successfully', data: order });
  } catch (err) {
    next(err);
  }
};

// POST /api/delivery/update-status/:orderId
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, comment, otp, proofUrl } = req.body;
    const order = await Order.findById(req.params.orderId);
    
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    
    if (order.deliveryPartnerId.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // OTP Verification for 'Delivered' status
    if (status === 'Delivered') {
      if (!otp || otp !== order.deliveryOtp) {
        return res.status(400).json({ success: false, message: 'Invalid OTP' });
      }
      order.deliveryProof = proofUrl;
      order.status = 'delivered'; // Update main order status too
    }

    if (status === 'Picked Up') {
      // Generate OTP when picked up
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      order.deliveryOtp = generatedOtp;
      // In a real app, send OTP to customer here
      console.log(`OTP for order ${order._id}: ${generatedOtp}`);
    }

    order.deliveryStatus = status;
    order.deliveryHistory.push({
      status,
      comment,
      timestamp: new Date()
    });

    // Sync with customer tracking history
    order.trackingHistory.push({
      status: `Delivery Update: ${status}`,
      comment: comment || `Your order status was updated to ${status} by the delivery partner.`,
      timestamp: new Date()
    });

    // Sync with main status if needed
    if (status === 'Out for Delivery') {
        order.status = 'shipped'; 
    } else if (status === 'Delivered') {
        order.status = 'delivered';
    }

    await order.save();

    // Update partner earnings if delivered
    if (status === 'Delivered') {
      const partner = await DeliveryPartner.findById(req.user.id);
      partner.earnings += 50; // Flat 50 per delivery for now
      partner.totalDeliveries += 1;
      await partner.save();
    }

    res.status(200).json({ success: true, message: `Status updated to ${status}`, data: order });
  } catch (err) {
    next(err);
  }
};

// GET /api/delivery/history
exports.getHistory = async (req, res, next) => {
  try {
    const orders = await Order.find({
      deliveryPartnerId: req.user.id,
      deliveryStatus: { $in: ['Delivered', 'Failed'] }
    }).sort({ updatedAt: -1 });
    
    res.status(200).json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
};

// POST /api/delivery/logout
exports.logout = (req, res) => {
  res.clearCookie('partnerRefreshToken');
  res.status(200).json({ success: true, message: 'Logged out' });
};
