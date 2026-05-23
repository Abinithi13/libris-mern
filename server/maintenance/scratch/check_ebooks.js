require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const Book = require('../models/Book');

async function checkEbooks() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        const ebooks = await Book.find({ isEbook: true });
        console.log("Total Ebooks:", ebooks.length);
        ebooks.forEach(b => {
            console.log(`Title: ${b.title}, fileUrl: ${b.fileUrl ? 'YES' : 'MISSING'}`);
        });
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkEbooks();
