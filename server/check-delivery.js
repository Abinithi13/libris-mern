const mongoose = require('mongoose');
require('dotenv').config();
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const User = require('./models/User');
  const dp = await User.find();
  const deliveryUsers = dp.filter(u => u.role === 'delivery_staff' || u.role === 'delivery_partner');
  console.log('Users with delivery roles:', deliveryUsers.map(u => ({ email: u.email, role: u.role })));
  
  try {
    const DPModel = require('./models/DeliveryPartner');
    const dps = await DPModel.find({});
    console.log('DeliveryPartner collection:', dps.map(u => u.email));
  } catch(e) {
    console.log('No DeliveryPartner collection');
  }
  
  process.exit(0);
});
