const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');
(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Hub.deleteMany({});
    await Hub.insertMany([
      { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
      { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
      { name: 'Surat Hub', city: 'Surat', pincode: '395003', isOperational: false }
    ]);
    console.log('3 sample hubs inserted');
  } catch (e) { console.error(e.message); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
})();
