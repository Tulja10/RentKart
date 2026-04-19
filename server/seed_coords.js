const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  try {
    const Tool = require('./src/models/Tool');
    const tools = await Tool.find();
    
    let updated = 0;
    for (let i = 0; i < tools.length; i++) {
      const latOffset = (Math.random() - 0.5) * 0.15; // ~7-8km spread
      const lngOffset = (Math.random() - 0.5) * 0.15;
      
      // Update coordinates to be around Indore area (default location)
      tools[i].coordinates = {
        type: 'Point',
        coordinates: [75.8577 + lngOffset, 22.7196 + latOffset]
      };
      
      await tools[i].save();
      updated++;
    }
    console.log(`Successfully updated ${updated} tools with realistic coordinates!`);
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
});
