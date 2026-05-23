require('dotenv').config();
const mongoose = require('mongoose');
const Rental = require('./models/Rental');
const Book = require('./models/Book');

async function fixRentalLinks() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        
        const rentals = await Rental.find({ isEbook: true });
        console.log(`Checking ${rentals.length} ebook rentals...`);

        for (const rental of rentals) {
            const book = await Book.findById(rental.bookId);
            if (book && book.fileUrl !== rental.fileUrl) {
                console.log(`Updating rental ${rental._id} for book "${rental.bookTitle}" to new URL...`);
                rental.fileUrl = book.fileUrl;
                await rental.save();
            }
        }

        console.log("Successfully synchronized all ebook rental links with their respective books!");
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

fixRentalLinks();
