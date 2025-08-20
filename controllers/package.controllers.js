const Package = require("../models/package.models");
const { createPaginationResponse } = require("../middlewares/pagination");

// Create a new package
exports.createPackage = async (req, res) => {
  try {
    const {
      name,
      package_info,
      video_limit = 0,
      status = 'active',
      position = 0,
      displayOrder = 0,
      isActive = true,
      sortOrder = 0,
      featured = false,
      priority = 0
    } = req.body;

    const newPackage = new Package({
      name,
      package_info,
      video_limit,
      status,
      position,
      displayOrder,
      isActive,
      sortOrder,
      featured,
      priority
    });

    await newPackage.save();

    res.status(201).json({
      message: "Package created successfully",
      package: newPackage
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get all packages
exports.getAllPackages = async (req, res) => {
  try {
    const { status } = req.query;
    // Build filter object
    let filter = {};
    if (status) filter.status = status;

    // Get total count of ALL packages in database
    const totalPackagesInDB = await Package.countDocuments({});

    // Check if pagination is requested
    if (req.hasPagination) {
      // Use pagination middleware data
      const { skip, limit, sort } = req.pagination;
      // Get packages with pagination
      const data = await Package.find(filter)
        .skip(skip)
        .limit(limit)
        .sort(sort || { position: 1, displayOrder: 1, priority: -1, createdAt: -1 });
      // Get total count of filtered packages
      const filteredPackages = await Package.countDocuments(filter);
      // Create pagination response using middleware helper
      const response = createPaginationResponse(data, filteredPackages, req.pagination, totalPackagesInDB);
      // Customize message based on results
      if (filteredPackages === 0) {
        response.message = "No packages found";
      } else if (data.length === 0) {
        response.message = "No packages found on this page";
      } else {
        response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalPackagesInDB} total packages in database`;
      }
      res.status(200).json(response);
    } else {
      // Return all packages without pagination
      const data = await Package.find(filter).sort({ position: 1, displayOrder: 1, priority: -1, createdAt: -1 });
      const filteredPackages = await Package.countDocuments(filter);
      res.status(200).json({
        success: true,
        message: filteredPackages === 0 ? "No packages found" : `All ${filteredPackages} packages fetched successfully out of ${totalPackagesInDB} total packages in database`,
        data,
        totalFilteredPackages: filteredPackages,
        totalPackagesInDB: totalPackagesInDB
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};

// Get package by ID
exports.getPackageById = async (req, res) => {
  try {
    const { id } = req.params;

    const package = await Package.findById(id);

    if (!package) {
      return res.status(404).json({
        message: "Package not found"
      });
    }

    res.status(200).json({
      message: "Package fetched successfully",
      package
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Update package
exports.updatePackage = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      package_info,
      video_limit,
      status,
      position,
      displayOrder,
      isActive,
      sortOrder,
      featured,
      priority
    } = req.body;

    const package = await Package.findById(id);

    if (!package) {
      return res.status(404).json({
        message: "Package not found"
      });
    }

    // Update fields if provided
    if (name) package.name = name;
    if (video_limit !== undefined) package.video_limit = video_limit;
    if (status) package.status = status;
    if (position !== undefined) package.position = position;
    if (displayOrder !== undefined) package.displayOrder = displayOrder;
    if (isActive !== undefined) package.isActive = isActive;
    if (sortOrder !== undefined) package.sortOrder = sortOrder;
    if (featured !== undefined) package.featured = featured;
    if (priority !== undefined) package.priority = priority;
    if (package_info) {
      if (package_info.line1) package.package_info.line1 = package_info.line1;
      if (package_info.line2) package.package_info.line2 = package_info.line2;
      if (package_info.line3) package.package_info.line3 = package_info.line3;
      if (package_info.line4) package.package_info.line4 = package_info.line4;
      if (package_info.line5) package.package_info.line5 = package_info.line5;
    }

    await package.save();

    res.status(200).json({
      message: "Package updated successfully",
      package
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Delete package
exports.deletePackage = async (req, res) => {
  try {
    const { id } = req.params;

    const package = await Package.findByIdAndDelete(id);

    if (!package) {
      return res.status(404).json({
        message: "Package not found"
      });
    }

    res.status(200).json({
      message: "Package deleted successfully",
      package
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}; 