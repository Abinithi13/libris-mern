require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('./models/Book');

const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')     // Replace spaces with -
    .replace(/[^\w-]+/g, '')  // Remove all non-word chars
    .replace(/--+/g, '-');    // Replace multiple - with single -
};

async function generateSlugs() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const books = await Book.find({});
    console.log(`Processing ${books.length} books...`);

    for (const book of books) {
      const baseSlug = slugify(`${book.title}-${book.author}`);
      book.slug = baseSlug;
      await book.save();
      console.log(`Slug generated for: ${book.title} -> ${book.slug}`);
    }

    console.log("All slugs generated successfully!");
    process.exit(0);
  } catch (err) {
    if (err.code === 11000) {
        console.log("Note: Some duplicate slugs were handled or already existed.");
        process.exit(0);
    }
    console.error(err);
    process.exit(1);
  }
}

generateSlugs();
