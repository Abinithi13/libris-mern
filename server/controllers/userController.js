const User = require('../models/User');

// GET /api/user/profile
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// PUT /api/user/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { name, phone } },
      { new: true, runValidators: true }
    ).select('-password');
    
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

// POST /api/user/address
const addAddress = async (req, res, next) => {
  try {
    const { street, city, state, pincode, isDefault, label } = req.body;
    
    const user = await User.findById(req.user.id);
    
    // If setting as default, unset others
    if (isDefault) {
      user.addresses.forEach(addr => addr.isDefault = false);
    }
    
    user.addresses.push({ street, city, state, pincode, isDefault, label });
    await user.save();
    
    res.status(200).json({ success: true, data: user.addresses });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/user/address/:index
const deleteAddress = async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);
      const index = parseInt(req.params.index);
      if (isNaN(index) || index < 0 || index >= user.addresses.length) {
          return res.status(400).json({ success: false, message: 'Invalid address index' });
      }

      user.addresses.splice(index, 1);
      await user.save();
      res.status(200).json({ success: true, data: user.addresses });
    } catch (err) {
      next(err);
    }
}

module.exports = {
  getProfile,
  updateProfile,
  addAddress,
  deleteAddress
};
