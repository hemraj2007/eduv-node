const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    duration: { type: String, required: true },
    actualFees: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    finalFees: { type: Number, required: true },
    courseImage: { type: String, required: false }, // Added: Path to course image (optional)
    status: { type: String, enum: ['Y', 'N'], default: 'Y' },
    createdDate: { type: Date, default: Date.now },
    updatedDate: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);
