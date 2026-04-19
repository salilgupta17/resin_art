const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const connectDB = require('./config/db');
const paymentRoutes = require('./routes/payment');
const adminRoutes = require('./routes/admin');
const trackingRoutes = require('./routes/tracking');
const productsRoutes = require('./routes/products');
const { router: authRoutes } = require('./routes/auth');

connectDB();

const path = require('path');

const app = express();
app.use(cors());

// Serve static fallback uploads securely
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Webhooks need raw body parsing for Stripe Signature verification
app.use((req, res, next) => {
  if (req.originalUrl === '/api/payment/verify-payment') {
    next();
  } else {
    express.json()(req, res, next);
  }
});

app.use('/api/payment', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', require('./routes/profile'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
