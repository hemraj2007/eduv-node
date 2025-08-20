const MembershipPlan = require("../models/membershipPlan.models");
const { createPaginationResponse } = require("../middlewares/pagination");

// Create a new membership plan
exports.createMembershipPlan = async (req, res) => {
  try {
    const {
      package_id,
      planName,
      price,
      discount = 0,
      finalPrice,
      status = 'active',
      duration,
      position = 0,
      displayOrder = 0,
      isActive = true,
      sortOrder = 0,
      featured = false,
      priority = 0
    } = req.body;

    const newMembershipPlan = new MembershipPlan({
      package_id,
      planName,
      price,
      discount,
      finalPrice,
      status,
      duration,
      position,
      displayOrder,
      isActive,
      sortOrder,
      featured,
      priority
    });

    await newMembershipPlan.save();

    res.status(201).json({
      message: "Membership plan created successfully",
      membershipPlan: newMembershipPlan
    });
  } catch (err) {
    // Handle duplicate key error specifically
    if (err.code === 11000) {
      return res.status(400).json({ 
        message: "Duplicate package_id error. Please ensure unique package_id or contact admin to remove unique constraint.",
        error: "Duplicate key error",
        details: "The package_id already exists. Multiple plans with same package_id are not allowed due to database constraint."
      });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get all membership plans
exports.getAllMembershipPlans = async (req, res) => {
  try {
    const { status, duration, package_id } = req.query;

    // Build filter object
    let filter = {};
    if (status) filter.status = status;
    if (duration) filter.duration = duration;
    if (package_id) filter.package_id = package_id;

    // Get total count of ALL membership plans in database
    const totalMembershipPlansInDB = await MembershipPlan.countDocuments({});
    
    // Check if pagination is requested
    if (req.hasPagination) {
      // Use pagination middleware data
      const { skip, limit, sort } = req.pagination;

      // Get membership plans with pagination
      const data = await MembershipPlan.find(filter)
        .skip(skip)
        .limit(limit)
        .sort(sort);

      // Get total count of filtered membership plans
      const filteredMembershipPlans = await MembershipPlan.countDocuments(filter);

      // Create pagination response using middleware helper
      const response = createPaginationResponse(data, filteredMembershipPlans, req.pagination, totalMembershipPlansInDB);
      
      // Customize message based on results
      if (filteredMembershipPlans === 0) {
        response.message = "No membership plans found";
      } else if (data.length === 0) {
        response.message = "No membership plans found on this page";
      } else {
        response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalMembershipPlansInDB} total membership plans in database`;
      }

      res.status(200).json(response);
    } else {
      // Return all membership plans without pagination
      const data = await MembershipPlan.find(filter).sort({ position: 1, displayOrder: 1, priority: -1, createdAt: -1 });
      const filteredMembershipPlans = await MembershipPlan.countDocuments(filter);

      res.status(200).json({
        success: true,
        message: filteredMembershipPlans === 0 ? "No membership plans found" : `All ${filteredMembershipPlans} membership plans fetched successfully out of ${totalMembershipPlansInDB} total membership plans in database`,
        data,
        totalFilteredMembershipPlans: filteredMembershipPlans,
        totalMembershipPlansInDB: totalMembershipPlansInDB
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

// Get membership plan by ID
exports.getMembershipPlanById = async (req, res) => {
  try {
    const { id } = req.params;

    const membershipPlan = await MembershipPlan.findById(id);

    if (!membershipPlan) {
      return res.status(404).json({
        message: "Membership plan not found"
      });
    }

    res.status(200).json({
      message: "Membership plan fetched successfully",
      membershipPlan
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Update membership plan
exports.updateMembershipPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      package_id,
      planName,
      price,
      discount,
      finalPrice,
      status,
      duration,
      position,
      displayOrder,
      isActive,
      sortOrder,
      featured,
      priority
    } = req.body;

    const membershipPlan = await MembershipPlan.findById(id);

    if (!membershipPlan) {
      return res.status(404).json({
        message: "Membership plan not found"
      });
    }

    // Update fields if provided
    if (package_id) membershipPlan.package_id = package_id;
    if (planName) membershipPlan.planName = planName;
    if (price !== undefined) membershipPlan.price = price;
    if (discount !== undefined) membershipPlan.discount = discount;
    if (status) membershipPlan.status = status;
    if (duration) membershipPlan.duration = duration;
    if (position !== undefined) membershipPlan.position = position;
    if (displayOrder !== undefined) membershipPlan.displayOrder = displayOrder;
    if (isActive !== undefined) membershipPlan.isActive = isActive;
    if (sortOrder !== undefined) membershipPlan.sortOrder = sortOrder;
    if (featured !== undefined) membershipPlan.featured = featured;
    if (priority !== undefined) membershipPlan.priority = priority;

    if (finalPrice !== undefined) {
      membershipPlan.finalPrice = finalPrice;
    }

    await membershipPlan.save();

    res.status(200).json({
      message: "Membership plan updated successfully",
      membershipPlan
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get membership plans by package ID
exports.getMembershipPlansByPackageId = async (req, res) => {
  try {
    const { packageId } = req.params;
    
    // Check if pagination is requested
    const hasPagination = req.query.page || req.query.limit;

    if (hasPagination) {
      // Get pagination parameters from query
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      const membershipPlans = await MembershipPlan.find({ package_id: packageId })
        .skip(skip)
        .limit(limit)
        .sort({ position: 1, displayOrder: 1, priority: -1, createdAt: -1 });

      // Get total count for pagination info
      const totalMembershipPlans = await MembershipPlan.countDocuments({ package_id: packageId });
      const totalPages = Math.ceil(totalMembershipPlans / limit);

      res.status(200).json({
        message: "Membership plans fetched successfully",
        membershipPlans: membershipPlans || [],
        pagination: {
          currentPage: page,
          totalPages: totalPages,
          totalMembershipPlans: totalMembershipPlans,
          membershipPlansPerPage: limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      });
    } else {
      // Return all membership plans without pagination
      const membershipPlans = await MembershipPlan.find({ package_id: packageId }).sort({ position: 1, displayOrder: 1, priority: -1, createdAt: -1 });
      const totalMembershipPlans = await MembershipPlan.countDocuments({ package_id: packageId });

      res.status(200).json({
        message: "All membership plans fetched successfully",
        membershipPlans: membershipPlans || [],
        totalMembershipPlans: totalMembershipPlans
      });
    }
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete membership plan
exports.deleteMembershipPlan = async (req, res) => {
  try {
    const { id } = req.params;

    const membershipPlan = await MembershipPlan.findByIdAndDelete(id);

    if (!membershipPlan) {
      return res.status(404).json({
        message: "Membership plan not found"
      });
    }

    res.status(200).json({
      message: "Membership plan deleted successfully",
      membershipPlan
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}; 