const CourseAssignment = require("../models/courseAssignment.models");
const Course = require("../models/course.models");
const Student = require("../models/student.models");
const mongoose = require("mongoose");

// Assign course(s) to a student
// Assign course(s) to a student
exports.assignCourse = async (req, res) => {
  try {
    const {
      student_id,
      course_id,
      additionalDiscount,
      startDate,
      endDate,
      paymentMethod,
      paymentReference,
      paidAmount,
      pendingAmount,       // <- Required
      totalFee             // <- Required
    } = req.body;

    const courseIds = course_id ? (Array.isArray(course_id) ? course_id : [course_id]) : [];

    // Create new course assignment
    const newAssignment = new CourseAssignment({
      student_id: student_id || null,
      course_id: courseIds,
      additionalDiscount: additionalDiscount || 0,
      totalFee: totalFee,                         // <- Add this
      pendingAmount: pendingAmount,               // <- Add this
      startDate: startDate || new Date(),
      endDate: endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default to 30 days from now
      paymentMethod: paymentMethod || 'cash',
      paymentReference: paymentReference || '',
      paidAmount,
    });

    await newAssignment.save();

    res.status(201).json({
      message: "Course(s) assigned successfully",
      assignment: newAssignment
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


// Get all course assignments
exports.getAllAssignments = async (req, res) => {
  try {
    const { student_id, status } = req.query;

    // Build filter object
    let filter = {};
    if (student_id) filter.student_id = student_id;
    if (status) filter.status = status;

    const assignments = await CourseAssignment.find(filter)
      .populate('student_id', 'name email')
      .populate('course_id', 'name duration finalFees');

    res.status(200).json(assignments);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Update payment status
exports.updatePayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { paidAmount, paymentMethod, paymentReference } = req.body;

    const assignment = await CourseAssignment.findById(id);

    if (assignment) {
      // Update paid amount
      assignment.paidAmount += Number(paidAmount) || 0;

      // Update payment method and reference
      if (paymentMethod) {
        assignment.paymentMethod = paymentMethod;
      }
      if (paymentReference) {
        assignment.paymentReference = paymentReference;
      }

      await assignment.save();
    }

    res.status(200).json({
      message: "Payment updated successfully",
      assignment
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get course assignments by student ID
exports.getAssignmentsByStudentId = async (req, res) => {
  try {
    const { id } = req.params;

    // Find all assignments for the student
    const assignments = await CourseAssignment.find({ student_id: id })
      .populate('student_id', 'name email mobile profilePicture')
      .populate('course_id', 'name duration finalFees');

    res.status(200).json({
      message: "Course assignments fetched successfully",
      assignments: assignments || []
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get course assignments by student ID and course ID
exports.getAssignmentByStudentAndCourse = async (req, res) => {
  try {
    const { studentId, courseId } = req.params;

    // Find all assignments for the student and course
    // Using $in operator since course_id is an array in the model
    const assignments = await CourseAssignment.find({
      student_id: studentId,
      course_id: { $in: [courseId] }
    })
      .populate('student_id', 'name email mobile')
      .populate('course_id', 'name duration finalFees');

    res.status(200).json({
      message: "Course assignments fetched successfully",
      assignments: assignments || []
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
