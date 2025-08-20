const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  subtitle: {
    type: String,
    required: false
  },
  image_path: {
    type: String,
    required: true
  },
  position: {
    type: Number,
    required: true
  },
  status: {
    type: Boolean,
    required: true,
    default: true
  },
  start_date: {
    type: Date,
    required: true
  },
  end_date: {
    type: Date,
    required: true
  },
  section: {
    type: String,
    required: true,
    enum: ['Hero', 'Promotions', 'Top']
  },
  page: {
    type: String,
    required: true,
    enum: ['Home', 'Courses', 'About']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Banner', bannerSchema);
