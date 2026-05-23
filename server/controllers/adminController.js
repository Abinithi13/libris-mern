const Order = require('../models/Order');
const Rental = require('../models/Rental');
const Book = require('../models/Book');

// GET /api/admin/dashboard
const getDashboardStats = async (req, res, next) => {
  try {
    // 1. Total Revenue (sum of all paid orders + paid rentals)
    const orderRevenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$finalAmount' } } }
    ]);
    
    // For rentals, we count paid ones (considering deposit + rental fee)
    const rentalRevenue = await Rental.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    const totalRevenue = (orderRevenue[0]?.total || 0) + (rentalRevenue[0]?.total || 0);

    // 2. Total Orders
    const totalOrders = await Order.countDocuments();

    // 3. Active Rentals
    const activeRentals = await Rental.countDocuments({ status: 'active' });

    // 4. Overdue Rentals
    const overdueRentals = await Rental.countDocuments({ status: 'overdue' });

    // 5. Total Books
    const totalBooks = await Book.countDocuments();

    // 6. Recent Orders
    const recentOrders = await Order.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    // 7. Overdue Rentals List
    const overdueRentalsList = await Rental.find({ status: 'overdue' })
      .populate('userId', 'name email')
      .populate('bookId', 'title');

    res.status(200).json({
      success: true,
      data: {
        stats: {
          totalRevenue,
          totalOrders,
          activeRentals,
          overdueRentals,
          totalBooks
        },
        recentOrders,
        overdueRentalsList
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardStats
};
