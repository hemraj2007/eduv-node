const Attendance = require("../models/attendance.models");
const Student = require("../models/student.models"); // For validation
const Course = require("../models/course.models"); // For validation
const CourseAssignment = require("../models/courseAssignment.models"); // For getting assigned courses
const { createPaginationResponse } = require("../middlewares/pagination");

// Add multiple attendances at once (bulk)
exports.addAttendances = async (req, res) => {
  try {
    const attendancesData = req.body; // Expect an array of objects: [{ studentId, courseId, status, date? }, ...]

    if (!Array.isArray(attendancesData) || attendancesData.length === 0) {
      return res.status(400).json({ message: "Request body must be a non-empty array of attendance objects" });
    }

    const savedAttendances = [];
    for (const data of attendancesData) {
      // Basic validation
      if (!data.studentId || !data.courseId) {
        return res.status(400).json({ message: "studentId and courseId are required for each attendance" });
      }

      // Check if student and course exist and are active
      const student = await Student.findOne({ _id: data.studentId, status: 'Y' });
      if (!student) {
        return res.status(404).json({ message: `Active student not found for ID: ${data.studentId}` });
      }

      const course = await Course.findOne({ _id: data.courseId, status: 'Y' });
      if (!course) {
        return res.status(404).json({ message: `Active course not found for ID: ${data.courseId}` });
      }

      // Check if the student is assigned to this course
      const isAssigned = student.course_id.some(course => course.toString() === data.courseId.toString());
      if (!isAssigned) {
        return res.status(400).json({ message: `Student ${data.studentId} is not assigned to course ${data.courseId}` });
      }

      // Check for duplicate attendance on the same date
      const attendanceDate = data.date ? new Date(data.date) : new Date();
      const startOfDay = new Date(attendanceDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(attendanceDate.setHours(23, 59, 59, 999));
      
      const existingAttendance = await Attendance.findOne({
        studentId: data.studentId,
        date: {
          $gte: startOfDay,
          $lte: endOfDay
        }
      });
      
      if (existingAttendance) {
        return res.status(400).json({ 
          message: `Attendance for student ${student.name} already exists for ${attendanceDate.toDateString()}` 
        });
      }

      // Create attendance
      const newAttendance = new Attendance({
        studentId: data.studentId,
        courseId: data.courseId,
        status: data.status || "Present",
        date: data.date || Date.now() // Auto-set to now if not provided
      });

      const saved = await newAttendance.save();
      savedAttendances.push(saved);
    }

    res.status(201).json({
      message: "Attendances added successfully",
      attendances: savedAttendances
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get all attendances (with optional filtering by date, student, or course)
exports.getAllAttendances = async (req, res) => {
  try {
    const { studentId, courseId, date } = req.query;
    let filter = {};
    if (studentId) filter.studentId = studentId;
    if (courseId) filter.courseId = courseId;
    if (date) filter.date = { $gte: new Date(date), $lt: new Date(new Date(date).setDate(new Date(date).getDate() + 1)) }; // Full day filter

    // Get total count of ALL attendances in database
    const totalAttendancesInDB = await Attendance.countDocuments({});
    
    // Check if pagination is requested
    if (req.hasPagination) {
      // Use pagination middleware data
      const { skip, limit, sort } = req.pagination;

      // Get attendances with pagination
      const data = await Attendance.find(filter)
        .populate("studentId", "name email") // Populate student name and email
        .populate("courseId", "name") // Populate course name
        .skip(skip)
        .limit(limit)
        .sort(sort);

      // Get total count of filtered attendances
      const filteredAttendances = await Attendance.countDocuments(filter);

      // Create pagination response using middleware helper
      const response = createPaginationResponse(data, filteredAttendances, req.pagination, totalAttendancesInDB);
      
      // Customize message based on results
      if (filteredAttendances === 0) {
        response.message = "No attendances found";
      } else if (data.length === 0) {
        response.message = "No attendances found on this page";
      } else {
        response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalAttendancesInDB} total attendances in database`;
      }

      res.status(200).json(response);
    } else {
      // Return all attendances without pagination
      const data = await Attendance.find(filter)
        .populate("studentId", "name email") // Populate student name and email
        .populate("courseId", "name") // Populate course name
        .sort({ createdAt: -1 });

      const filteredAttendances = await Attendance.countDocuments(filter);

      res.status(200).json({
        success: true,
        message: filteredAttendances === 0 ? "No attendances found" : `All ${filteredAttendances} attendances fetched successfully out of ${totalAttendancesInDB} total attendances in database`,
        data,
        totalFilteredAttendances: filteredAttendances,
        totalAttendancesInDB: totalAttendancesInDB
      });
    }
  } catch (err) {
    res.status(500).json({ 
      success: false,
      message: "Server error", 
      error: err.message 
    });
  }
};

// Get attendance by ID
exports.getAttendanceById = async (req, res) => {
  try {
    const attendance = await Attendance.findById(req.params.id)
      .populate("studentId", "name")
      .populate("courseId", "name");

    if (!attendance) {
      return res.status(404).json({ message: "Attendance not found" });
    }

    res.status(200).json({ message: "Attendance fetched successfully", attendance });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Update attendance by ID
exports.updateAttendance = async (req, res) => {
  try {
    const attendanceId = req.params.id;
    const { studentId, courseId, status, date, notes } = req.body;

    // Check if attendance exists
    const existingAttendance = await Attendance.findById(attendanceId);
    if (!existingAttendance) {
      return res.status(404).json({ message: "Attendance record not found" });
    }

    // If studentId or courseId is being updated, validate them
    if (studentId && studentId !== existingAttendance.studentId.toString()) {
      const student = await Student.findOne({ _id: studentId, status: 'Y' });
      if (!student) {
        return res.status(404).json({ message: "Active student not found" });
      }
    }

    if (courseId && courseId !== existingAttendance.courseId.toString()) {
      const course = await Course.findOne({ _id: courseId, status: 'Y' });
      if (!course) {
        return res.status(404).json({ message: "Active course not found" });
      }
    }

    // Check for duplicate if date is being changed
    if (date && date !== existingAttendance.date.toISOString().split('T')[0]) {
      const attendanceDate = new Date(date);
      const startOfDay = new Date(attendanceDate.setHours(0, 0, 0, 0));
      const endOfDay = new Date(attendanceDate.setHours(23, 59, 59, 999));
      
      const duplicateAttendance = await Attendance.findOne({
        _id: { $ne: attendanceId }, // Exclude current record
        studentId: studentId || existingAttendance.studentId,
        date: {
          $gte: startOfDay,
          $lte: endOfDay
        }
      });
      
      if (duplicateAttendance) {
        return res.status(400).json({ 
          message: "Attendance for this student already exists on the selected date" 
        });
      }
    }

    // Update attendance
    const updatedAttendance = await Attendance.findByIdAndUpdate(
      attendanceId,
      {
        studentId: studentId || existingAttendance.studentId,
        courseId: courseId || existingAttendance.courseId,
        status: status || existingAttendance.status,
        date: date || existingAttendance.date,
        notes: notes !== undefined ? notes : existingAttendance.notes,
        updatedDate: Date.now()
      },
      { new: true }
    ).populate("studentId", "name").populate("courseId", "name");

    res.status(200).json({
      message: "Attendance updated successfully",
      attendance: updatedAttendance
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete attendance by ID
exports.deleteAttendance = async (req, res) => {
  try {
    const attendanceId = req.params.id;

    // Check if attendance exists
    const attendance = await Attendance.findById(attendanceId);
    if (!attendance) {
      return res.status(404).json({ message: "Attendance record not found" });
    }

    // Delete the attendance record
    await Attendance.findByIdAndDelete(attendanceId);

    res.status(200).json({
      message: "Attendance deleted successfully"
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get courses assigned to a student (for attendance form)
exports.getAssignedCoursesByStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    // Validate student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    // Get course assignments for the student
    const assignments = await CourseAssignment.find({ student_id: studentId })
      .populate('course_id', 'name duration finalFees status')
      .sort({ createdAt: -1 });

    // Extract unique courses from assignments
    const assignedCourses = [];
    const courseIds = new Set();

    assignments.forEach(assignment => {
      if (Array.isArray(assignment.course_id)) {
        assignment.course_id.forEach(course => {
          if (course && course.status === 'Y' && !courseIds.has(course._id.toString())) {
            courseIds.add(course._id.toString());
            assignedCourses.push({
              _id: course._id,
              name: course.name,
              duration: course.duration,
              finalFees: course.finalFees
            });
          }
        });
      }
    });

    res.status(200).json({
      message: "Assigned courses fetched successfully",
      student: {
        _id: student._id,
        name: student.name,
        email: student.email
      },
      assignedCourses: assignedCourses
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};





