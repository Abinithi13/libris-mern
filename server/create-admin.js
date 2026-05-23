require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const adminEmail = 'admin@libris.com';
    const existing = await User.findOne({ email: adminEmail });

    if (existing) {
      existing.role = 'admin';
      existing.password = 'adminpassword';
      await existing.save();
      console.log('User already exists, promoted to admin and password reset');
    } else {
      await User.create({
        name: 'Admin User',
        email: adminEmail,
        password: 'adminpassword',
        role: 'admin',
        isVerified: true
      });
      console.log('Admin user created: admin@libris.com / adminpassword');
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

createAdmin();
