const cron = require('node-cron');
const Rental = require('../models/Rental');

const initRentalCron = () => {
  // Run every day at 9:00 AM
  cron.schedule('0 9 * * *', async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    try {
      // Mark overdue: active rentals past due date
      const result = await Rental.updateMany(
        { 
          status: 'active', 
          rentalEndDate: { $lt: today } 
        },
        { 
          $set: { status: 'overdue' } 
        }
      );
      console.log(`Rental cron: overdue rentals updated. ${result.modifiedCount} rentals marked as overdue.`);
    } catch (err) {
      console.error('Rental cron error:', err);
    }
  });
  console.log('Rental cron job initialized');
};

module.exports = initRentalCron;
