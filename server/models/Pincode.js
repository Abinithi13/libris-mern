const mongoose = require('mongoose');

const pincodeSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 6,
    maxlength: 6
  },
  city: {
    type: String,
    required: true
  },
  state: {
    type: String,
    required: true
  },
  isServiceable: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Pincode', pincodeSchema);
