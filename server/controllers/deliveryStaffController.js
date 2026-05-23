const User = require('../models/User');
const Order = require('../models/Order');
const jwt = require('jsonwebtoken');

const generateTokens = (staff) => {
  const payload = { id: staff._id, role: 'delivery_staff', email: staff.email };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });
  return { accessToken };
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const staff = await User.findOne({ email: email.toLowerCase() });

    if (!staff || !(await staff.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const { accessToken } = generateTokens(staff);

    res.status(200).json({
      success: true,
      data: {
        staff: {
          _id: staff._id,
          name: staff.name,
          email: staff.email,
          role: 'delivery_staff',
        },
        accessToken,
      },
    });
  } catch (err) {
    next(err);
  }
};

exports.getAssignedOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      deliveryStaffId: req.user.id,
      deliveryStatus: { $ne: 'Delivered' }
    }).populate('userId', 'name email phone');
    
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const deliveredToday = await Order.countDocuments({
      deliveryStaffId: req.user.id,
      deliveryStatus: 'Delivered',
      updatedAt: { $gte: startOfDay }
    });

    res.status(200).json({ 
      success: true, 
      data: orders,
      deliveredToday
    });
  } catch (err) {
    console.error('[DELIVERY DEBUG] Error fetching orders:', err);
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { status, comment, otp } = req.body;
    const order = await Order.findById(req.params.orderId);
    
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    
    if (order.deliveryStaffId?.toString() !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // OTP Verification for 'Delivered' status
    if (status === 'Delivered') {
      if (!otp) {
        return res.status(400).json({ success: false, message: 'OTP is required for delivery confirmation' });
      }
      if (otp !== order.deliveryOtp) {
        return res.status(400).json({ success: false, message: 'Invalid OTP. Please check with the customer.' });
      }
      order.status = 'delivered';
      order.paymentStatus = 'paid';
    }

    // Generate OTP when picked up
    if (status === 'Picked Up') {
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      order.deliveryOtp = generatedOtp;
      console.log(`[OTP DEBUG] Generated OTP for order ${order._id}: ${generatedOtp}`);
    }
    
    order.deliveryStatus = status;
    order.deliveryHistory.push({ status, comment, timestamp: new Date() });
    order.trackingHistory.push({ 
      status: `Delivery Update: ${status}`, 
      comment: comment || `Order status updated to ${status}` 
    });

    if (status === 'Out for Delivery') {
      order.status = 'shipped';
    }

    await order.save();
    res.status(200).json({ 
      success: true, 
      message: `Status updated to ${status}${status === 'Picked Up' ? '. OTP generated: ' + order.deliveryOtp : ''}`, 
      data: order 
    });
  } catch (err) {
    next(err);
  }
};

// Admin managed Delivery Staff
exports.createStaff = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    const staff = await User.create({ 
      name, 
      email, 
      password, 
      phone, 
      role: 'delivery_staff',
      isVerified: true 
    });
    res.status(201).json({ success: true, data: staff });
  } catch (err) {
    next(err);
  }
};

exports.getAllStaff = async (req, res, next) => {
  try {
    const staff = await User.find({ role: 'delivery_staff' }).select('-password');
    res.status(200).json({ success: true, data: staff });
  } catch (err) {
    next(err);
  }
};

exports.deleteStaff = async (req, res, next) => {
  try {
    const staff = await User.findOneAndDelete({ _id: req.params.id, role: 'delivery_staff' });
    if (!staff) return res.status(404).json({ success: false, message: 'Staff not found' });
    res.status(200).json({ success: true, message: 'Staff deleted' });
  } catch (err) {
    next(err);
  }
};
