const mongoose = require("mongoose");

const membershipPlanSchema = new mongoose.Schema({
  package_id: {
    type: String,
    required: true,
    trim: true
  },
  planName: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true
  },
  discount: {
    type: Number,
    default: 0
  },
  finalPrice: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  duration: {
    type: Number,
    required: true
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



module.exports = mongoose.model("MembershipPlan", membershipPlanSchema); 