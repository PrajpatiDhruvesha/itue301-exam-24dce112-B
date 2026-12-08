const dns = require('node:dns');

dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
require('./listeners/notificationListener');
const app = express();
app.use(requestLogger);
app.use(cors());
app.use(express.json());
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/hubs', require('./routes/hubRoutes'));
app.use('/api/v1/parcels', require('./routes/parcelRoutes'));
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use((error, req, res, next) => {
  if (error.name === 'ValidationError') return res.status(400).json({ success: false, message: 'Validation failed', errors: Object.values(error.errors).map(e => e.message) });
  if (error.code === 11000) return res.status(409).json({ success: false, message: 'Duplicate value already exists' });
  if (error.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid ID or value' });
  console.error('[ERROR]', error.message);
  res.status(500).json({ success: false, message: 'Internal server error' });
});
const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`[SERVER] Running on port ${PORT}`)))
  .catch(error => { console.error('[DB] Connection failed:', error.message); process.exit(1); });
