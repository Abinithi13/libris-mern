require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('./models/Book');

async function updateEbooks() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        
        // Atomic Habits
        await Book.findOneAndUpdate(
            { title: /Atomic Habits/i },
            { fileUrl: 'https://books.google.com/books?id=w7dMDwAAQBAJ&printsec=frontcover&output=embed' }
        );
        
        // Clean Code
        await Book.findOneAndUpdate(
            { title: /Clean Code/i },
            { fileUrl: 'https://books.google.com/books?id=4t1LAAAAQBAJ&printsec=frontcover&output=embed' }
        );

        console.log("Successfully updated Atomic Habits and Clean Code with Google Books previews!");
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

updateEbooks();
