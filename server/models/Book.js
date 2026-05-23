const mongoose = require('mongoose');
const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')     // Replace spaces with -
    .replace(/[^\w-]+/g, '')   // Remove all non-word chars
    .replace(/--+/g, '-');    // Replace multiple - with single -
};

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    genre: {
      type: [String],
      required: [true, 'Genre is required'],
    },
    tags: {
      type: [String],
      default: [],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
    },
    rentalPrice: {
      type: Number,
      default: 0,
    },
    rentalDeposit: {
      type: Number,
      default: 0,
    },
    isAvailableForRent: {
      type: Boolean,
      default: false,
    },
    isAvailableForSale: {
      type: Boolean,
      default: true,
    },
    stock: {
      type: Number,
      default: 0,
    },
    rentalStock: {
      type: Number,
      default: 0,
    },
    coverImage: {
      type: String,
      default: '',
    },
    publisher: {
      type: String,
      default: '',
    },
    publicationYear: {
      type: Number,
    },
    language: {
      type: String,
      default: 'English',
    },
    pages: {
      type: Number,
      default: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    newArrival: {
      type: Boolean,
      default: false,
    },
    ratings: {
      average: {
        type: Number,
        default: 0,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
    isEbook: {
      type: Boolean,
      default: false,
    },
    fileUrl: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Pre-save hook to generate slug
bookSchema.pre('save', function (next) {
  if (!this.isModified('title')) return next();
  this.slug = slugify(this.title) + '-' + Math.floor(Math.random() * 1000);
  next();
});

// Text index for search
bookSchema.index({ title: 'text', author: 'text' });

module.exports = mongoose.model('Book', bookSchema);
