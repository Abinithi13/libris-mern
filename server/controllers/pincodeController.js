const Pincode = require('../models/Pincode');

// GET /api/pincodes/check/:code
exports.checkPincode = async (req, res, next) => {
  try {
    const pincode = await Pincode.findOne({ code: req.params.code, isServiceable: true });
    if (!pincode) {
      return res.status(200).json({ 
        success: false, 
        message: 'Delivery not available in this area' 
      });
    }
    res.status(200).json({ 
      success: true, 
      message: 'Delivery available',
      data: pincode
    });
  } catch (err) {
    next(err);
  }
};

// Admin Routes
// GET /api/pincodes
exports.getAllPincodes = async (req, res, next) => {
  try {
    const pincodes = await Pincode.find().sort({ code: 1 });
    res.status(200).json({ success: true, data: pincodes });
  } catch (err) {
    next(err);
  }
};

// POST /api/pincodes
exports.addPincode = async (req, res, next) => {
  try {
    const pincode = await Pincode.create(req.body);
    res.status(201).json({ success: true, data: pincode });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/pincodes/:id
exports.deletePincode = async (req, res, next) => {
  try {
    await Pincode.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Pincode removed' });
  } catch (err) {
    next(err);
  }
};

// PUT /api/pincodes/:id/toggle
exports.togglePincode = async (req, res, next) => {
  try {
    const pincode = await Pincode.findById(req.params.id);
    pincode.isServiceable = !pincode.isServiceable;
    await pincode.save();
    res.status(200).json({ success: true, data: pincode });
  } catch (err) {
    next(err);
  }
};
