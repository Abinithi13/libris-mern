require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function checkDuplicates() {
    await mongoose.connect(process.env.MONGODB_URI);
    const users = await User.find({});
    const emails = users.map(u => u.email);
    const duplicates = emails.filter((item, index) => emails.indexOf(item) !== index);
    
    console.log("Total users:", users.length);
    console.log("Duplicate emails found:", duplicates);
    
    // Check original admin/user from seed
    const admin = await User.findOne({ email: 'admin@libris.com' });
    console.log("Admin found:", !!admin);
    
    process.exit(0);
}

checkDuplicates();
