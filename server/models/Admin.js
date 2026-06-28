/**
 * Admin Mongoose Schema & Model
 * InAmigos Foundation — Volunteer Portal
 */

const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ['super-admin', 'admin'],
      default: 'admin'
    },
    approved: {
      type: Boolean,
      default: false
    },
    userStatus: {
      type: String,
      enum: ['active', 'suspended', 'inactive'],
      default: 'active'
    },
    permissions: {
      type: [String],
      default: ['manage_volunteers']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Admin', AdminSchema);
