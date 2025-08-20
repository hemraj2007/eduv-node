const mongoose = require("mongoose");

const packageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  package_info: {
    line1: {
      type: String,
      required: true,
      trim: true
    },
    line2: {
      type: String,
      required: true,
      trim: true
    },
    line3: {
      type: String,
      required: true,
      trim: true
    },
    line4: {
      type: String,
      required: true,
      trim: true
    },
    line5: {
      type: String,
      required: true,
      trim: true
    }
  },
  video_limit: {
    type: Number,
    default: 0,
    min: 0
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  // Pagination and ordering fields
  position: {
    type: Number,
    default: 0,
    min: 0
  },
  displayOrder: {
    type: Number,
    default: 0,
    min: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  sortOrder: {
    type: Number,
    default: 0
  },
  featured: {
    type: Boolean,
    default: false
  },
  priority: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("Package", packageSchema); 