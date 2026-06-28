const mongoose = require('mongoose');

const CampaignSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    type: {
      type: String,
      required: true,
      enum: ['event', 'campaign', 'fundraiser']
    },
    status: {
      type: String,
      required: true,
      enum: ['upcoming', 'active', 'completed'],
      default: 'upcoming'
    },
    date: {
      type: Date,
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Campaign', CampaignSchema);
