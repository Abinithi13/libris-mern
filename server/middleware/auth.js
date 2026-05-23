const jwt = require('jsonwebtoken');

// Verify access token from Bearer header or cookie
const verifyToken = (req, res, next) => {
  let token;

  // Check Authorization header first
  console.log('Auth Header:', req.headers.authorization);
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'No token, authorization denied' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token is not valid' });
  }
};

// Require admin role
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Admin access required' });
};

// Require delivery staff role
const isDeliveryStaff = (req, res, next) => {
  if (req.user && (req.user.role === 'delivery_staff' || req.user.role === 'delivery_partner')) {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Delivery Staff access required' });
};

module.exports = { verifyToken, isAdmin, isDeliveryStaff };
