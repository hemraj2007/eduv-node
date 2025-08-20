const Banner = require('../models/banner.model');
const path = require('path');
const fs = require('fs');
const { createPaginationResponse } = require("../middlewares/pagination");

// Create a new banner
const createBanner = async (req, res) => {
  try {
    const {
      title,
      subtitle,
      position,
      status,
      start_date,
      end_date,
      section,
      page
    } = req.body;

    // Handle file upload
    let image_path = '';
    if (req.file) {
      image_path = req.file.path;
    }

    const banner = new Banner({
      title,
      subtitle,
      image_path,
      position,
      status,
      start_date,
      end_date,
      section,
      page
    });

    await banner.save();
    res.status(201).json({
      success: true,
      message: 'Banner created successfully',
      data: banner
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating banner',
      error: error.message
    });
  }
};

// Get all banners
const getAllBanners = async (req, res) => {
  try {
    // Get total count of ALL banners in database
    const totalBannersInDB = await Banner.countDocuments({});
    
    // Check if pagination is requested
    if (req.hasPagination) {
      // Use pagination middleware data
      const { skip, limit, sort } = req.pagination;

      // Get banners with pagination
      const data = await Banner.find()
        .skip(skip)
        .limit(limit)
        .sort(sort);

      // Get total count of banners
      const totalBanners = await Banner.countDocuments({});

      // Create pagination response using middleware helper
      const response = createPaginationResponse(data, totalBanners, req.pagination, totalBannersInDB);
      
      // Customize message based on results
      if (totalBanners === 0) {
        response.message = "No banners found";
      } else if (data.length === 0) {
        response.message = "No banners found on this page";
      } else {
        response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalBannersInDB} total banners in database`;
      }

      res.status(200).json(response);
    } else {
      // Return all banners without pagination
      const data = await Banner.find().sort({ position: 1 });

      res.status(200).json({
        success: true,
        message: totalBannersInDB === 0 ? "No banners found" : `All ${totalBannersInDB} banners fetched successfully`,
        data,
        totalBanners: totalBannersInDB
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving banners',
      error: error.message
    });
  }
};

// Get a single banner by ID
const getBannerById = async (req, res) => {
  try {
    const { id } = req.params;
    const banner = await Banner.findById(id);
    
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Banner retrieved successfully',
      data: banner
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving banner',
      error: error.message
    });
  }
};

// Update a banner
const updateBanner = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      subtitle,
      position,
      status,
      start_date,
      end_date,
      section,
      page
    } = req.body;

    // Find the existing banner
    const banner = await Banner.findById(id);
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found'
      });
    }

    // Handle file upload if a new file is provided
    let image_path = banner.image_path;
    if (req.file) {
      // Delete the old image file if it exists
      if (banner.image_path && fs.existsSync(banner.image_path)) {
        fs.unlinkSync(banner.image_path);
      }
      image_path = req.file.path;
    }

    // Update the banner
    const updatedBanner = await Banner.findByIdAndUpdate(
      id,
      {
        title,
        subtitle,
        image_path,
        position,
        status,
        start_date,
        end_date,
        section,
        page
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Banner updated successfully',
      data: updatedBanner
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating banner',
      error: error.message
    });
  }
};

// Delete a banner
const deleteBanner = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find the banner to get the image path
    const banner = await Banner.findById(id);
    if (!banner) {
      return res.status(404).json({
        success: false,
        message: 'Banner not found'
      });
    }

    // Delete the image file if it exists
    if (banner.image_path && fs.existsSync(banner.image_path)) {
      fs.unlinkSync(banner.image_path);
    }

    // Delete the banner from the database
    await Banner.findByIdAndDelete(id);
    
    res.status(200).json({
      success: true,
      message: 'Banner deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting banner',
      error: error.message
    });
  }
};

module.exports = {
  createBanner,
  getAllBanners,
  getBannerById,
  updateBanner,
  deleteBanner
};
