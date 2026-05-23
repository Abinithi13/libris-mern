require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function giftCoins() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const result = await User.updateMany({}, { $set: { librisCoins: 500 } });
        console.log(`Successfully gifted 500 Libris Coins to ${result.modifiedCount} users!`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

giftCoins();
