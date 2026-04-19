const mongoose = require('mongoose');
require('dotenv').config({ path: '.env' });
const Rental = require('./src/models/Rental');
const User = require('./src/models/User');
const Tool = require('./src/models/Tool');

async function check() {
  await mongoose.connect(process.env.MONGODB_URI);
  const rahul = await User.findOne({ email: 'rahul@example.com' });
  const rentals = await Rental.find({ 
    seller: rahul._id,
    status: { $in: ['COMPLETED', 'DAMAGED'] }
  })
  .populate('tool', 'name images')
  .populate('buyer', 'name');
  
  console.log('Completed rentals found for Rahul:', rentals.length);
  const formatted = rentals.map(t => ({
    toolName: t.tool?.name,
    buyerName: t.buyer?.name,
    rentalAmount: t.totalPrice,
  }));
  console.log(JSON.stringify(formatted, null, 2));
  process.exit(0);
}
check();
