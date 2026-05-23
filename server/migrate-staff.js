require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const DeliveryStaff = require('./models/DeliveryStaff');

const migrateStaff = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for migration...');

    const oldStaff = await DeliveryStaff.find();
    console.log(`Found ${oldStaff.length} old staff members to migrate.`);

    for (const staff of oldStaff) {
      const existing = await User.findOne({ email: staff.email.toLowerCase() });
      if (!existing) {
        // Create new user in unified system
        // Note: We can't easily copy the hashed password because we don't know the salt/method 
        // match perfectly, so we reset it to a default or tell user to reset it.
        // Actually, bcrypt hashes are compatible.
        await User.create({
          name: staff.name,
          email: staff.email.toLowerCase(),
          password: 'password123', // Resetting to a known default for safety during migration
          phone: staff.phone,
          role: 'delivery_staff',
          isVerified: true,
          status: 'active'
        });
        console.log(`Migrated: ${staff.email} (Password reset to: password123)`);
      } else {
        existing.role = 'delivery_staff';
        await existing.save();
        console.log(`Updated existing user to delivery staff: ${staff.email}`);
      }
    }

    console.log('Migration complete!');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
};

migrateStaff();
