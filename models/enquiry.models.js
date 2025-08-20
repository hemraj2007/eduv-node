const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true },
    email: { type: String, required: true },
    phone_number: { type: String, required: true },
    course_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    additional_message: { type: String, default: '' },
    status: {
      type: String,
      enum: ['In Progress', 'New', 'Contacted', 'Converted', 'Closed'],
      default: 'New'
    },
    status_description: { type: String, default: '' },
    priority: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium'
    },
    assigned_to: { type: String, default: '' },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Enquiry", enquirySchema);