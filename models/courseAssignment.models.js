const mongoose = require("mongoose");

const courseAssignmentSchema = new mongoose.Schema(
  {
    student_id: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Student', 
      required: true 
    },
    course_id: [{ 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Course', 
      required: true 
    }],
    additionalDiscount: { 
      type: String, 
      default: 0 
    },
    totalFee: { 
      type: String, 
      required: true 
    },
    startDate: { 
      type: Date, 
      required: true 
    },
    endDate: { 
      type: Date, 
      required: true 
    },
    paidAmount: { 
      type: String, 
    },
    pendingAmount: { 
      type: String, 
      required: true 
    },
    paymentMethod: { 
      type: String, 
      enum: ['cash', 'card', 'upi', 'bank transfer', 'other'], 
      default: 'cash' 
    },
    paymentReference: { 
      type: String, 
      default: '' 
    },
    status: { 
      type: String, 
      enum: ['pending', 'paid'], 
      default: 'pending' 
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("CourseAssignment", courseAssignmentSchema);
