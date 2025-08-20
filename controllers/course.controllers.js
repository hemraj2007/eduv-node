const Course = require("../models/course.models");
const { AddCourseSchema, UpdateCourseSchema } = require("../Validations/course.validation");
const { createPaginationResponse } = require("../middlewares/pagination");

// Add a new course
exports.addCourse = async (req, res) => {
  try {
    // Validate request body against schema
    const { error, value } = AddCourseSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    // Check if course with same name already exists
    const existingCourse = await Course.findOne({ name: value.name });
    if (existingCourse) {
      return res.status(400).json({ message: "Course with this name already exists" });
    }

    // Handle course image (from file upload)
    const courseImage = req.file ? req.file.filename : null;

    // Create new course object
    const newCourse = new Course({
      name: value.name,
      duration: value.duration,
      actualFees: value.actualFees,
      discount: value.discount || 0,
      finalFees: value.finalFees,
      courseImage, // Added: Set course image
      status: value.status || 'Y'
    });

    // Save course to database
    await newCourse.save();

    res.status(201).json({
      message: "Course added successfully",
      course: newCourse
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get all courses with filtering
exports.getAllCourses = async (req, res) => {
  try {
    const { search, status } = req.query;

    // Build filter object
    let filter = {};
    if (status && status !== 'all') filter.status = status;

    // Search by name
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    // Get total count of ALL courses in database
    const totalCoursesInDB = await Course.countDocuments({});
    
    // Check if pagination is requested
    if (req.hasPagination) {
      // Use pagination middleware data
      const { skip, limit, sort } = req.pagination;

      // Get courses with pagination
      const courses = await Course.find(filter)
        .skip(skip)
        .limit(limit)
        .sort(sort);
      
      // Get student counts for each course
      const Student = require("../models/student.models");
      const coursesWithStudentCount = await Promise.all(courses.map(async (course) => {
        const studentCount = await Student.countDocuments({ course_id: course._id, status: 'Y' });
        return {
          ...course.toObject(),
          studentCount
        };
      }));

      // Get total count of filtered courses
      const filteredCourses = await Course.countDocuments(filter);

      // Create pagination response using middleware helper
      const response = createPaginationResponse(coursesWithStudentCount, filteredCourses, req.pagination, totalCoursesInDB);
      
      // Customize message based on results
      if (filteredCourses === 0) {
        response.message = "No courses found";
      } else if (coursesWithStudentCount.length === 0) {
        response.message = "No courses found on this page";
      } else {
        response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalCoursesInDB} total courses in database`;
      }

      res.status(200).json(response);
    } else {
      // Return all courses without pagination
      const courses = await Course.find(filter);
      
      // Get student counts for each course
      const Student = require("../models/student.models");
      const coursesWithStudentCount = await Promise.all(courses.map(async (course) => {
        const studentCount = await Student.countDocuments({ course_id: course._id, status: 'Y' });
        return {
          ...course.toObject(),
          studentCount
        };
      }));

      const filteredCourses = await Course.countDocuments(filter);

      res.status(200).json({
        success: true,
        message: filteredCourses === 0 ? "No courses found" : `All ${filteredCourses} courses fetched successfully out of ${totalCoursesInDB} total courses in database`,
        data: coursesWithStudentCount,
        totalFilteredCourses: filteredCourses,
        totalCoursesInDB: totalCoursesInDB
      });
    }
  } catch (err) {
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: err.message 
    });
  }
};

// Get course by ID
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Get students enrolled in this course
    const Student = require("../models/student.models");
    const enrolledStudents = await Student.find({ course_id: req.params.id, status: 'Y' })
      .select('name email mobile gender');
    
    res.status(200).json({
      message: 'Course fetched successfully',
      course,
      enrolledStudents
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update course
exports.updateCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    
    // Validate request body against schema
    const { error, value } = UpdateCourseSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    
    // Check if course exists
    const existingCourse = await Course.findById(courseId);
    if (!existingCourse) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // If name is being updated, check if it already exists
    if (value.name && value.name !== existingCourse.name) {
      const nameExists = await Course.findOne({ name: value.name, _id: { $ne: courseId } });
      if (nameExists) {
        return res.status(400).json({ message: 'Course with this name already exists' });
      }
    }
    
    // Handle course image (update if new file provided, else keep existing)
    const courseImage = req.file ? req.file.filename : existingCourse.courseImage;
    
    // Prepare update data
    const updateData = {
      ...value,
      courseImage, // Added: Update course image
      updatedDate: Date.now()
    };
    
    // Update course
    const updatedCourse = await Course.findByIdAndUpdate(
      courseId,
      updateData,
      { new: true }
    );
    
    res.status(200).json({
      message: 'Course updated successfully',
      course: updatedCourse
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete course
exports.deleteCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Check if course is associated with any students
    const Student = require("../models/student.models");
    const studentsWithCourse = await Student.countDocuments({ course_id: courseId });
    if (studentsWithCourse > 0) {
      return res.status(400).json({
        message: 'Cannot delete course as it is associated with students. Update or remove those students first.'
      });
    }
    
    // Delete course
    await Course.findByIdAndDelete(courseId);
    
    res.status(200).json({ message: 'Course deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update course status
exports.updateCourseStatus = async (req, res) => {
  try {
    const courseId = req.params.id;
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }
    
    // Toggle status
    const newStatus = course.status === 'Y' ? 'N' : 'Y';
    
    // Update status
    const updatedCourse = await Course.findByIdAndUpdate(
      courseId,
      { status: newStatus, updatedDate: Date.now() },
      { new: true }
    );
    
    res.status(200).json({
      message: 'Course status updated successfully',
      course: updatedCourse
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
