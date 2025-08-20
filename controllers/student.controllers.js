const Student = require("../models/student.models");
const Course = require("../models/course.models");
const { AddStudentSchema, UpdateStudentSchema } = require("../Validations/student.validation");
const bcrypt = require('bcryptjs');

const mongoose = require("mongoose");
const { sendWelcomeEmailForStudentRegistration } = require("../config/email");
const { createPaginationResponse } = require("../middlewares/pagination");

exports.addStudent = async (req, res) => {
  try {
    // Convert dob string (from form-data) to Date object before validation
    if (req.body.dob) {
      req.body.dob = new Date(req.body.dob);
    }

    // Validate request body - confirmPassword must be present in req.body for Joi to work correctly
    const { error, value } = AddStudentSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    // Check for existing student email
    const existingStudent = await Student.findOne({ email: value.email });
    if (existingStudent) {
      return res.status(400).json({ message: "Student with this email already exists" });
    }

    const newStudent = new Student({
      name: value.name,
      email: value.email,
      mobile: value.mobile,
      password: value.password, // hashed in pre-save hook
      gender: value.gender,
      dob: value.dob,
      address: value.address,
      course_id: value.course_id ? (Array.isArray(value.course_id) ? value.course_id : [value.course_id]) : [], // Ensure course_id is always an array
      rollNumber: value.rollNumber || undefined, // Set to undefined if not provided to avoid null
      documents: value.documents || [], // Ensure documents is always an array
      status: value.status || "Y",
      createdDate: Date.now(),
      updatedDate: Date.now(),
    });

    if (req.file) {
      newStudent.profilePicture = req.file.filename;
    }

    await newStudent.save();

    console.log(`Attempting to send email to: ${value.email} for student: ${value.name}`);
    // Send welcome email to the student
    const emailSent = await sendWelcomeEmailForStudentRegistration(value.email, value.name, value.password);
    
    res.status(201).json({
      message: "Student added successfully",
      student: {
        _id: newStudent._id,
        name: newStudent.name,
        email: newStudent.email,
        mobile: newStudent.mobile,
        gender: newStudent.gender,
        dob: newStudent.dob,
        address: newStudent.address,
        course_id: newStudent.course_id,
        documents: newStudent.documents,
        status: newStudent.status,
        profilePicture: newStudent.profilePicture,
        createdDate: newStudent.createdDate,
        updatedDate: newStudent.updatedDate,
      },
      emailSent: emailSent
    });
  } catch (err) {
    console.error("Error in addStudent:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


exports.getAllStudents = async (req, res) => {
  try {
    const { search, role, gender, course_id } = req.query;
    let filter = {};
    if (role && role !== 'all') filter.role = role;
    if (gender && gender !== 'all') filter.gender = gender;
    if (course_id && course_id !== 'all') filter.course_id = course_id.includes(',') ? { $in: course_id.split(',') } : { $in: [course_id] };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } }
      ];
    }
    // Get total count of ALL students in database
    const totalStudentsInDB = await Student.countDocuments({});
    // Check if pagination is requested
    if (req.hasPagination) {
      const { skip, limit, sort } = req.pagination;
      const data = await Student.find(filter)
        .populate('course_id')
        .skip(skip)
        .limit(limit)
        .sort(sort || { createdDate: -1 });
      const filteredStudents = await Student.countDocuments(filter);
      const response = createPaginationResponse(data, filteredStudents, req.pagination, totalStudentsInDB);
      if (filteredStudents === 0) {
        response.message = "No students found";
      } else if (data.length === 0) {
        response.message = "No students found on this page";
      } else {
        response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalStudentsInDB} total students in database`;
      }
      res.status(200).json(response);
    } else {
      const data = await Student.find(filter).populate('course_id').sort({ createdDate: -1 });
      const filteredStudents = await Student.countDocuments(filter);
      res.status(200).json({
        success: true,
        message: filteredStudents === 0 ? "No students found" : `All ${filteredStudents} students fetched successfully out of ${totalStudentsInDB} total students in database`,
        data,
        totalFilteredStudents: filteredStudents,
        totalStudentsInDB: totalStudentsInDB
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};


exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('course_id');
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.status(200).json({
      message: 'Student fetched successfully',
      student: {
        _id: student._id,
        name: student.name,
        email: student.email,
        mobile: student.mobile,
        gender: student.gender,
        dob: student.dob,
        address: student.address,
        course_id: student.course_id,
        documents: student.documents,
        status: student.status,
        profilePicture: student.profilePicture,
        createdDate: student.createdDate,
        updatedDate: student.updatedDate
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


exports.updateStudent = async (req, res) => {
  try {
    const studentId = req.params.id;

    // If dob present, convert string to Date
    if (req.body.dob) {
      req.body.dob = new Date(req.body.dob);
    }

    const { error, value } = UpdateStudentSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const existingStudent = await Student.findById(studentId);
    if (!existingStudent) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const updateData = {
      ...value,
      updatedDate: Date.now()
    };
    
    // Ensure course_id is always an array
    if (updateData.course_id) {
      // Convert single course_id to array if needed
      const courseIds = Array.isArray(updateData.course_id) ? updateData.course_id : [updateData.course_id];
      updateData.course_id = courseIds;
      
      // Check if all courses exist
      for (const courseId of courseIds) {
        const course = await Course.findById(courseId);
        if (!course) {
          return res.status(404).json({
            success: false,
            message: `Course with ID ${courseId} not found`,
          });
        }
      }
    }
    
    // Handle rollNumber to avoid null values
    if (updateData.rollNumber === null || updateData.rollNumber === '') {
      updateData.rollNumber = undefined;
    }

    // Hash password if provided
    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(req.body.password, salt);
    }

    // Profile picture update
    if (req.file) {
      updateData.profilePicture = req.file.filename;
    }

    const updatedStudent = await Student.findByIdAndUpdate(studentId, updateData, { new: true }).lean().populate('course_id');

    // Determine updated fields for the email
    const changedFields = {};
    for (const key in updateData) {
      // Exclude password and check if the value has actually changed
      if (key !== 'password' && JSON.stringify(updateData[key]) !== JSON.stringify(existingStudent[key])) {
        changedFields[key] = updateData[key];
      }
    }

    // Send update email if there are changes (excluding password)
    if (Object.keys(changedFields).length > 0) {
      console.log(`Attempting to send update email to: ${updatedStudent.email} for student: ${updatedStudent.name}`);
      await sendStudentUpdateEmail(updatedStudent.email, updatedStudent.name, changedFields, "EduVeritas");
    }

    res.status(200).json({
      message: 'Student updated successfully',
      student: updatedStudent
    });
  } catch (err) {
    console.error("Error in updateStudent:", err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


exports.deleteStudent = async (req, res) => {
  try {
    const studentId = req.params.id;
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    await Student.findByIdAndDelete(studentId);
    res.status(200).json({ message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


exports.updateStudentStatus = async (req, res) => {
  try {
    const studentId = req.params.id;
    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const newStatus = student.status === 'Y' ? 'N' : 'Y';

    const updatedStudent = await Student.findByIdAndUpdate(studentId, { status: newStatus, updatedDate: Date.now() }, { new: true });

    res.status(200).json({
      message: 'Student status updated successfully',
      student: updatedStudent
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

exports.loginStudent = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Check if student is active
    if (student.status !== 'Y') {
      return res.status(400).json({ message: "Account is deactivated. Please contact administrator." });
    }

    const isMatch = await student.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Create JWT token
    const jwt = require("jsonwebtoken");
    const token = jwt.sign(
      { 
        studentId: student._id, 
        email: student.email,
        role: 'student'
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      message: "Student login successful",
      student: {
        _id: student._id,
        name: student.name,
        email: student.email,
        mobile: student.mobile,
        gender: student.gender,
        dob: student.dob,
        address: student.address,
        course_id: student.course_id,
        documents: student.documents,
        status: student.status,
        profilePicture: student.profilePicture,
        createdDate: student.createdDate,
        updatedDate: student.updatedDate
      },
      token
    });
  } catch (error) {
    console.error("Student login error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getStudentsByCourseId = async (req, res) => {
  try {
    const courseId = req.params.courseId;
    
    // Validate if courseId is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return res.status(400).json({ success: false, message: 'Invalid course ID format' });
    }
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    
    // Find students with this course_id
    const students = await Student.find({ course_id: courseId, status: 'Y' })
      .select('-password') // Exclude password from the response
      .populate('course_id');
    
    return res.status(200).json({
      success: true,
      message: students.length > 0 ? `${students.length} students found for this course` : 'No students found for this course',
      data: students,
      count: students.length
    });
  } catch (err) {
    console.error('Error in getStudentsByCourseId:', err);
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};
