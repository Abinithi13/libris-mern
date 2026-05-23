const PricingConfig = require('../models/PricingConfig');

// GET /api/pricing
exports.getConfigs = async (req, res, next) => {
  try {
    const configs = await PricingConfig.find().sort({ type: 1, threshold: 1 });
    res.status(200).json({ success: true, data: configs });
  } catch (err) {
    next(err);
  }
};

// POST /api/pricing
exports.createConfig = async (req, res, next) => {
  try {
    const config = await PricingConfig.create(req.body);
    res.status(201).json({ success: true, data: config });
  } catch (err) {
    next(err);
  }
};

// PUT /api/pricing/:id
exports.updateConfig = async (req, res, next) => {
  try {
    const config = await PricingConfig.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    res.status(200).json({ success: true, data: config });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/pricing/:id
exports.deleteConfig = async (req, res, next) => {
  try {
    await PricingConfig.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Pricing rule deleted' });
  } catch (err) {
    next(err);
  }
};

// Helper function to calculate discounts
exports.calculateBulkDiscount = async (items, subtotal) => {
  const configs = await PricingConfig.find({ isActive: true });
  
  const totalQuantity = items.reduce((acc, item) => acc + item.quantity, 0);
  
  let bestDiscount = 0;
  
  // Check quantity based discounts
  const quantityConfigs = configs.filter(c => c.type === 'bulk_quantity').sort((a, b) => b.threshold - a.threshold);
  for (const config of quantityConfigs) {
    if (totalQuantity >= config.threshold) {
      bestDiscount = Math.max(bestDiscount, config.discount);
      break; 
    }
  }
  
  // Check amount based discounts
  const amountConfigs = configs.filter(c => c.type === 'bulk_amount').sort((a, b) => b.threshold - a.threshold);
  for (const config of amountConfigs) {
    if (subtotal >= config.threshold) {
      bestDiscount = Math.max(bestDiscount, config.discount);
      break;
    }
  }
  
  return bestDiscount;
};

exports.calculateRentalDiscount = async (days) => {
  const configs = await PricingConfig.find({ isActive: true, type: 'rental_duration' }).sort({ threshold: -1 });
  
  for (const config of configs) {
    if (days >= config.threshold) {
      return config.discount;
    }
  }
  
  return 0;
};
