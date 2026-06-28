/**
 * Volunteer Mongoose Schema & Model
 * InAmigos Foundation — Volunteer Portal
 */

const mongoose = require('mongoose');

const VolunteerSchema = new mongoose.Schema(
  {
    /* ── Step 1: Personal Info ── */
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number']
    },
    dob: {
      type: Date,
      required: [true, 'Date of birth is required']
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: ['Male', 'Female', 'Non-binary', 'Prefer not to say']
    },

    /* ── Step 2: Location & Availability ── */
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true
    },
    pinCode: {
      type: String,
      required: [true, 'Pin code is required'],
      match: [/^\d{6}$/, 'Please enter a valid 6-digit pin code']
    },
    availability: {
      type: [String],
      required: [true, 'Please select your availability'],
      validate: {
        validator: (v) => v.length > 0,
        message: 'At least one availability option is required'
      }
    },
    hoursPerWeek: {
      type: Number,
      required: [true, 'Hours per week is required'],
      min: [1, 'Minimum 1 hour per week'],
      max: [40, 'Maximum 40 hours per week']
    },

    /* ── Step 3: Skills & Interests ── */
    causeAreas: {
      type: [String],
      required: [true, 'Please select at least one cause area'],
      validate: {
        validator: (v) => v.length > 0,
        message: 'At least one cause area is required'
      }
    },
    skills: {
      type: [String],
      default: []
    },
    languages: {
      type: [String],
      required: [true, 'Please specify at least one language'],
      validate: {
        validator: (v) => v.length > 0,
        message: 'At least one language is required'
      }
    },
    hasExperience: {
      type: Boolean,
      default: false
    },
    experienceDetails: {
      type: String,
      default: ''
    },
    occupation: {
      type: String,
      trim: true,
      default: ''
    },

    /* ── Step 4: Commitment & Declaration ── */
    emergencyName: {
      type: String,
      required: [true, 'Emergency contact name is required'],
      trim: true
    },
    emergencyPhone: {
      type: String,
      required: [true, 'Emergency contact phone is required'],
      match: [/^[6-9]\d{9}$/, 'Please enter a valid emergency contact number']
    },
    motivation: {
      type: String,
      default: ''
    },
    heardFrom: {
      type: String,
      enum: ['Social Media', 'Friend / Family', 'Website', 'Event', 'News / Media', 'Other', ''],
      default: ''
    },
    agreedTerms: {
      type: Boolean,
      required: [true, 'You must agree to the terms and conditions'],
      validate: {
        validator: (v) => v === true,
        message: 'You must accept the terms and conditions'
      }
    },

    /* ── System Fields ── */
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    userStatus: {
      type: String,
      enum: ['active', 'suspended', 'inactive'],
      default: 'active'
    },
    assignedCampaigns: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Campaign'
      }
    ],
    completedTasks: {
      type: [String],
      default: []
    },
    adminNote: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: { createdAt: 'registeredAt', updatedAt: 'updatedAt' }
  }
);

/* Indexes for faster queries */
VolunteerSchema.index({ status: 1 });
VolunteerSchema.index({ registeredAt: -1 });

module.exports = mongoose.model('Volunteer', VolunteerSchema);
