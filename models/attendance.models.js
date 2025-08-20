const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student", // Reference to Student model
      required: true
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course", // Reference to Course model
      required: true
    },
    status: {
      type: String,
      enum: ["Present", "Absent"],
      default: "Present"
    },
    date: {
      type: Date,
      default: Date.now // Defaults to current date/time (UTC; adjust for IST if needed)
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Attendance", attendanceSchema);
