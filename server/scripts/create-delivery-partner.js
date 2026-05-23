require('dotenv').config();
const mongoose = require('mongoose');
const DeliveryPartner = require('../models/DeliveryPartner');

async function createPartner() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB...');

    const partnerData = {
      name: 'Rohan Delivery',
      email: 'delivery@libris.com',
      password: 'Delivery@123',
      phone: '9876543210',
      vehicleType: 'Bike',
      vehicleNumber: 'MH-01-AB-1234'
    };

    const existingPartner = await DeliveryPartner.findOne({ email: partnerData.email });
    if (existingPartner) {
      console.log('Partner already exists');
    } else {
      await DeliveryPartner.create(partnerData);
      console.log('✅ Delivery Partner created successfully!');
    }

    console.log('\nLogin Credentials:');
    console.log('Email:', partnerData.email);
    console.log('Password:', partnerData.password);

    process.exit(0);
  } catch (err) {
    console.error('Error creating partner:', err);
    process.exit(1);
  }
}

createPartner();
