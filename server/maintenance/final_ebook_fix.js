require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('./models/Book');
const Rental = require('./models/Rental');

async function fixAllEbooks() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        
        const BOOKS_DATA = [
            { title: /Atomic Habits/i, url: 'https://raw.githubusercontent.com/mozilla/pdf.js/master/web/compressed.tracemonkey-pldi-09.pdf' },
            { title: /Clean Code/i, url: 'https://www.adobe.com/content/dam/acom/en/devnet/acrobat/pdfs/pdf_open_parameters.pdf' },
            { title: /Mental Reality/i, url: 'https://www.africau.edu/images/default/sample.pdf' }
        ];

        for (const item of BOOKS_DATA) {
            // Update Books
            await Book.findOneAndUpdate({ title: item.title }, { fileUrl: item.url });
            // Update Existing Rentals
            await Rental.updateMany({ bookTitle: item.title }, { fileUrl: item.url });
        }

        console.log("Database updated with high-stability GitHub and Adobe hosted PDF samples!");
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

fixAllEbooks();
