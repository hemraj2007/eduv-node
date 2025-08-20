const Enquiry = require("../models/enquiry.models");
const Course = require("../models/course.models");
const { AddEnquirySchema, UpdateEnquirySchema } = require("../Validations/enquiry.validation");
const { createPaginationResponse } = require("../middlewares/pagination");

// Add a new enquiry
exports.addEnquiry = async (req, res) => {
  try {
    // Validate request body against schema
    const { error, value } = AddEnquirySchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    // Check if course exists
    const courseExists = await Course.findById(value.course_id);
    if (!courseExists) {
      return res.status(400).json({ message: "Selected course does not exist" });
    }

    // Create new enquiry object
    const newEnquiry = new Enquiry({
      full_name: value.full_name,
      email: value.email,
      phone_number: value.phone_number,
      course_id: value.course_id,
      additional_message: value.additional_message || '',
      status: value.status || 'New',
      status_description: value.status_description || '',
      priority: value.priority || 'medium',
      assigned_to: value.assigned_to || ''
    });

    // Save enquiry to database
    await newEnquiry.save();

    res.status(201).json({ 
      message: "Enquiry added successfully", 
      enquiry: newEnquiry
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get all enquiries with filtering
exports.getAllEnquiries = async (req, res) => {
  try {
    const { search, status, priority, course_id, from_date, to_date } = req.query;

    // Build filter object
    let filter = {};
    
    // Filter by status
    if (status && status !== 'all') filter.status = status;
    
    // Filter by priority
    if (priority && priority !== 'all') filter.priority = priority;
    
    // Filter by course
    if (course_id && course_id !== 'all') filter.course_id = course_id;
    
    // Filter by date range
    if (from_date || to_date) {
      filter.created_at = {};
      if (from_date) filter.created_at.$gte = new Date(from_date);
      if (to_date) {
        const toDateObj = new Date(to_date);
        toDateObj.setHours(23, 59, 59, 999); // Set to end of day
        filter.created_at.$lte = toDateObj;
      }
    }

    // Search by name, email, or phone
    if (search) {
      filter.$or = [
        { full_name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone_number: { $regex: search, $options: 'i' } }
      ];
    }

    // Get total count of ALL enquiries in database
    const totalEnquiriesInDB = await Enquiry.countDocuments({});
    
    // Check if pagination is requested
    if (req.hasPagination) {
      // Use pagination middleware data
      const { skip, limit, sort } = req.pagination;

      // Get enquiries with pagination
      const data = await Enquiry.find(filter)
        .populate('course_id', 'name duration')
        .skip(skip)
        .limit(limit)
        .sort(sort);

      // Get total count of filtered enquiries
      const filteredEnquiries = await Enquiry.countDocuments(filter);

      // Create pagination response using middleware helper
      const response = createPaginationResponse(data, filteredEnquiries, req.pagination, totalEnquiriesInDB);
      
      // Customize message based on results
      if (filteredEnquiries === 0) {
        response.message = "No enquiries found";
      } else if (data.length === 0) {
        response.message = "No enquiries found on this page";
      } else {
        response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalEnquiriesInDB} total enquiries in database`;
      }

      res.status(200).json(response);
    } else {
      // Return all enquiries without pagination
      const data = await Enquiry.find(filter)
        .populate('course_id', 'name duration')
        .sort({ created_at: -1 }); // Sort by newest first

      const filteredEnquiries = await Enquiry.countDocuments(filter);

      res.status(200).json({
        success: true,
        message: filteredEnquiries === 0 ? "No enquiries found" : `All ${filteredEnquiries} enquiries fetched successfully out of ${totalEnquiriesInDB} total enquiries in database`,
        data,
        totalFilteredEnquiries: filteredEnquiries,
        totalEnquiriesInDB: totalEnquiriesInDB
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

// Get enquiry by ID
exports.getEnquiryById = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id)
      .populate('course_id', 'name duration actualFees finalFees');
    
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    res.status(200).json({ 
      message: 'Enquiry fetched successfully', 
      enquiry
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update enquiry
exports.updateEnquiry = async (req, res) => {
  try {
    const enquiryId = req.params.id;
    
    // Validate request body against schema
    const { error, value } = UpdateEnquirySchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    
    // Check if enquiry exists
    const existingEnquiry = await Enquiry.findById(enquiryId);
    if (!existingEnquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    // If course_id is being updated, check if it exists
    if (value.course_id) {
      const courseExists = await Course.findById(value.course_id);
      if (!courseExists) {
        return res.status(400).json({ message: "Selected course does not exist" });
      }
    }
    
    // Prepare update data
    const updateData = {
      ...value,
      updated_at: Date.now()
    };
    
    // Update enquiry
    const updatedEnquiry = await Enquiry.findByIdAndUpdate(
      enquiryId, 
      updateData, 
      { new: true }
    ).populate('course_id', 'name duration');
    
    res.status(200).json({ 
      message: 'Enquiry updated successfully', 
      enquiry: updatedEnquiry 
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete enquiry
exports.deleteEnquiry = async (req, res) => {
  try {
    const enquiryId = req.params.id;
    
    // Check if enquiry exists
    const enquiry = await Enquiry.findById(enquiryId);
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    // Delete enquiry
    await Enquiry.findByIdAndDelete(enquiryId);
    
    res.status(200).json({ message: 'Enquiry deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update enquiry status
exports.updateEnquiryStatus = async (req, res) => {
  try {
    const enquiryId = req.params.id;
    const { status, status_description } = req.body;
    
    // Validate status
    if (!status || !['In Progress', 'New', 'Contacted', 'Converted', 'Closed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }
    
    // Check if enquiry exists
    const enquiry = await Enquiry.findById(enquiryId);
    if (!enquiry) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    // Update status
    const updatedEnquiry = await Enquiry.findByIdAndUpdate(
      enquiryId, 
      { 
        status, 
        status_description: status_description || enquiry.status_description,
        updated_at: Date.now() 
      }, 
      { new: true }
    ).populate('course_id', 'name duration');
    
    res.status(200).json({ 
      message: 'Enquiry status updated successfully', 
      enquiry: updatedEnquiry 
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get enquiry statistics
exports.getEnquiryStats = async (req, res) => {
  try {
    // Get counts by status
    const statusCounts = await Enquiry.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);
    
    // Get counts by priority
    const priorityCounts = await Enquiry.aggregate([
      { $group: { _id: "$priority", count: { $sum: 1 } } }
    ]);
    
    // Get counts by course
    const courseCounts = await Enquiry.aggregate([
      { $group: { _id: "$course_id", count: { $sum: 1 } } }
    ]);
    
    // Get course details for the course counts
    const courseIds = courseCounts.map(item => item._id);
    const courses = await Course.find({ _id: { $in: courseIds } }, 'name');
    
    // Map course names to counts
    const courseCountsWithNames = courseCounts.map(item => {
      const course = courses.find(c => c._id.toString() === item._id.toString());
      return {
        course_id: item._id,
        course_name: course ? course.name : 'Unknown',
        count: item.count
      };
    });
    
    // Get total count
    const totalCount = await Enquiry.countDocuments();
    
    // Get today's count
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCount = await Enquiry.countDocuments({ created_at: { $gte: today } });
    
    // Get this week's count
    const startOfWeek = new Date();
    startOfWeek.setDate(today.getDate() - today.getDay()); // Start of week (Sunday)
    startOfWeek.setHours(0, 0, 0, 0);
    const weekCount = await Enquiry.countDocuments({ created_at: { $gte: startOfWeek } });
    
    // Get this month's count
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthCount = await Enquiry.countDocuments({ created_at: { $gte: startOfMonth } });
    
    res.status(200).json({
      message: 'Enquiry statistics fetched successfully',
      stats: {
        total: totalCount,
        today: todayCount,
        week: weekCount,
        month: monthCount,
        status: statusCounts,
        priority: priorityCounts,
        courses: courseCountsWithNames
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};