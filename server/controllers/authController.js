const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');

const generateTokens = (user, rememberMe = false) => {
  const payload = { id: user._id, role: user.role, email: user.email };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '15m',
  });

  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: rememberMe ? '30d' : (process.env.JWT_REFRESH_EXPIRE || '1d'),
  });

  return { accessToken, refreshToken };
};

// Helper: set refresh token cookie
const setRefreshCookie = (res, refreshToken, rememberMe = false) => {
  const options = {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
  };
  
  if (rememberMe) {
    options.maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
  }
  
  res.cookie('refreshToken', refreshToken, options);
};

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password } = req.body;

    // Check for existing user
    const normalizedEmail = email.trim().toLowerCase();
    console.log(`[AUTH DEBUG] Registering email: ${normalizedEmail}`);
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      console.log(`[AUTH DEBUG] Registration failed: Email ${normalizedEmail} already exists`);
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    // Create user (isVerified:true — skip OTP for now)
    const user = await User.create({ name, email: normalizedEmail, password, isVerified: true });
    console.log(`[AUTH DEBUG] User created: ${user.email}`);

    const { accessToken, refreshToken } = generateTokens(user, false);
    setRefreshCookie(res, refreshToken, false);

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: { _id: user._id, name: user.name, email: user.email, role: user.role },
        accessToken,
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password, rememberMe } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    console.log(`[AUTH DEBUG] Login attempt for ${user.email}. Password match: ${isMatch}`);
    
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const { accessToken, refreshToken } = generateTokens(user, rememberMe);
    setRefreshCookie(res, refreshToken, rememberMe);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: { _id: user._id, name: user.name, email: user.email, role: user.role },
        accessToken,
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout
const logout = (req, res) => {
  res.clearCookie('refreshToken');
  return res.status(200).json({ success: true, message: 'Logged out successfully' });
};

// POST /api/auth/refresh-token
const refreshToken = (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      return res.status(401).json({ success: false, message: 'No refresh token' });
    }

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);

    const newAccessToken = jwt.sign(
      { id: decoded.id, role: decoded.role, email: decoded.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '15m' }
    );

    return res.status(200).json({ success: true, data: { accessToken: newAccessToken } });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token is not valid' });
  }
};

// GET /api/auth/me  (protected)
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    return res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, refreshToken, getMe };
