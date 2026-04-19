const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  try {
    const Tool = require('./src/models/Tool');
    const tools = await Tool.find();
    
    // Use a much smaller spread (approx 2-3km) to make them feel "nearer"
    const BASE_LAT = 22.7196;
    const BASE_LNG = 75.8577;
    
    let updated = 0;
    for (let i = 0; i < tools.length; i++) {
      const latOffset = (Math.random() - 0.5) * 0.04; // ~2.2km spread
      const lngOffset = (Math.random() - 0.5) * 0.04; 
      
      tools[i].coordinates = {
        type: 'Point',
        coordinates: [BASE_LNG + lngOffset, BASE_LAT + latOffset]
      };
      
      await tools[i].save();
      updated++;
    }
    console.log(`Successfully re-seeded ${updated} tools with much closer coordinates (within ~2km)!`);
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
});
