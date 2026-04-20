/**
 * RentKart Backend — Main Entry Point
 * Express server with MongoDB Atlas via Mongoose
 */

// Force Google DNS to fix ISP SRV resolution issues
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const toolRoutes = require('./routes/toolRoutes');
const rentalRoutes = require('./routes/rentalRoutes');
const requestRoutes = require('./routes/requestRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const chatRoutes = require('./routes/chatRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();

// ---------------------
// Middleware
// ---------------------
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ---------------------
// Routes
// ---------------------
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/tools', toolRoutes);
app.use('/api/rentals', rentalRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);

// API root — shows available endpoints
app.get('/api', (req, res) => {
  res.json({
    status: 'success',
    message: 'RentKart API is running 🚀',
    endpoints: {
      health: 'GET /api/health',
      auth: 'POST /api/auth/signup, POST /api/auth/login',
      user: 'GET /api/user/me',
      tools: 'GET /api/tools',
      rentals: 'GET /api/rentals/my-rentals',
      requests: 'GET /api/requests/sent',
      wishlist: 'GET /api/wishlist',
      reviews: 'GET /api/reviews/tool/:toolId',
      chat: 'GET /api/chat/rental/:rentalId',
      dashboard: 'GET /api/dashboard/buyer, GET /api/dashboard/seller',
      notifications: 'GET /api/notifications',
    },
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'success', message: 'RentKart API is running 🚀' });
});

// ---------------------
// Error Handler (must be last)
// ---------------------
app.use(errorHandler);

// ---------------------
// Start Server
// ---------------------
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 RentKart Server running on port ${PORT}`);
    console.log(`📡 API available at http://localhost:${PORT}/api`);
  });
});
