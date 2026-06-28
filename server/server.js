/**
 * InAmigos Foundation — Volunteer Portal
 * Express + MongoDB Server Entry Point
 */

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');

const volunteerRoutes = require('./routes/volunteerRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

/* ── Middleware ── */
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

/* ── Routes ── */
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/admin', adminRoutes);

/* ── Health Check ── */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'InAmigos Volunteer API is running 🤝' });
});

/* ── 404 Handler ── */
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

/* ── Global Error Handler ── */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

/* ── MongoDB Connection ── */
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB Atlas');

    // Seed default admin if none exists
    const Admin = require('./models/Admin');
    const bcrypt = require('bcryptjs');
    const existingAdmin = await Admin.findOne({ email: process.env.ADMIN_EMAIL });
    if (!existingAdmin) {
      const hashed = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
      await Admin.create({
        email: process.env.ADMIN_EMAIL,
        password: hashed,
        name: 'Super Admin'
      });
      console.log('🔑 Default admin account created:', process.env.ADMIN_EMAIL);
    }

    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });
