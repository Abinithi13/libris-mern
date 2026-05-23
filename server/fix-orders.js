require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Order = require('./models/Order');
const DeliveryStaff = require('./models/DeliveryStaff');

const fixOrderAssignments = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB...');

    const oldStaff = await DeliveryStaff.find();
    console.log(`Checking ${oldStaff.length} delivery staff members...`);

    for (const staff of oldStaff) {
      const newUser = await User.findOne({ email: staff.email.toLowerCase(), role: 'delivery_staff' });
      if (newUser) {
        const result = await Order.updateMany(
          { deliveryStaffId: staff._id },
          { deliveryStaffId: newUser._id }
        );
        console.log(`Updated ${result.modifiedCount} orders for ${staff.email} (Old ID: ${staff._id} -> New ID: ${newUser._id})`);
      }
    }

    console.log('Order assignment fix complete!');
    process.exit(0);
  } catch (err) {
    console.error('Fix failed:', err);
    process.exit(1);
  }
};

fixOrderAssignments();
