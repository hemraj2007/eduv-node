const Slider = require('../models/slider.model');
const fs = require('fs');
const path = require('path');
const { createPaginationResponse } = require("../middlewares/pagination");

// Get all sliders
const getAllSliders = async (req, res) => {
  try {
    // Get total count of ALL sliders in database
    const totalSlidersInDB = await Slider.countDocuments({});
    // Check if pagination is requested
    if (req.hasPagination) {
      const { skip, limit, sort } = req.pagination;
      const data = await Slider.find()
        .skip(skip)
        .limit(limit)
        .sort(sort || { position: 1, createdAt: -1 });
      const filteredSliders = await Slider.countDocuments({});
      const response = createPaginationResponse(data, filteredSliders, req.pagination, totalSlidersInDB);
      if (filteredSliders === 0) {
        response.message = "No sliders found";
      } else if (data.length === 0) {
        response.message = "No sliders found on this page";
      } else {
        response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalSlidersInDB} total sliders in database`;
      }
      res.status(200).json(response);
    } else {
      const data = await Slider.find().sort({ position: 1, createdAt: -1 });
      res.status(200).json({
        success: true,
        message: totalSlidersInDB === 0 ? "No sliders found" : `All ${totalSlidersInDB} sliders fetched successfully`,
        data,
        totalSliders: totalSlidersInDB
      });
    }
  } catch (error) {
    console.error('Error fetching sliders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching sliders',
      error: error.message
    });
  }
};

// Get slider by ID
const getSliderById = async (req, res) => {
  try {
    const { id } = req.params;
    const slider = await Slider.findById(id);
    
    if (!slider) {
      return res.status(404).json({
        success: false,
        message: 'Slider not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Slider retrieved successfully',
      data: slider
    });
  } catch (error) {
    console.error('Error fetching slider:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching slider',
      error: error.message
    });
  }
};

// Create new slider
const createSlider = async (req, res) => {
  try {
    const { title, subtitle, description, position, status } = req.body;
    
    // Validate required fields
    if (!title || !position) {
      return res.status(400).json({
        success: false,
        message: 'Title and position are required'
      });
    }
    
    // Check if image is uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Image is required'
      });
    }
    
    // Create slider object
    const sliderData = {
      title: title.trim(),
      subtitle: subtitle ? subtitle.trim() : '',
      description: description ? description.trim() : '',
      position: parseInt(position),
      status: status || 'Y',
      image: req.file.filename
    };
    
    const slider = new Slider(sliderData);
    await slider.save();
    
    res.status(201).json({
      success: true,
      message: 'Slider created successfully',
      data: slider
    });
  } catch (error) {
    // Delete uploaded file if slider creation fails
    if (req.file) {
      const filePath = path.join(__dirname, '../uploads/sliders', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    console.error('Error creating slider:', error);
    
    if (error.message.includes('Position already exists')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error creating slider',
      error: error.message
    });
  }
};

// Update slider
const updateSlider = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subtitle, description, position, status } = req.body;
    
    // Find existing slider
    const existingSlider = await Slider.findById(id);
    if (!existingSlider) {
      // Delete uploaded file if slider not found
      if (req.file) {
        const filePath = path.join(__dirname, '../uploads/sliders', req.file.filename);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
      
      return res.status(404).json({
        success: false,
        message: 'Slider not found'
      });
    }
    
    // Validate required fields
    if (!title || !position) {
      return res.status(400).json({
        success: false,
        message: 'Title and position are required'
      });
    }
    
    // Prepare update data
    const updateData = {
      title: title.trim(),
      subtitle: subtitle ? subtitle.trim() : '',
      description: description ? description.trim() : '',
      position: parseInt(position),
      status: status || 'Y'
    };
    
    // Handle image update
    if (req.file) {
      // Delete old image
      const oldImagePath = path.join(__dirname, '../uploads/sliders', existingSlider.image);
      if (fs.existsSync(oldImagePath)) {
        fs.unlinkSync(oldImagePath);
      }
      
      updateData.image = req.file.filename;
    }
    
    // Update slider
    const updatedSlider = await Slider.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    });
    
    res.status(200).json({
      success: true,
      message: 'Slider updated successfully',
      data: updatedSlider
    });
  } catch (error) {
    // Delete uploaded file if update fails
    if (req.file) {
      const filePath = path.join(__dirname, '../uploads/sliders', req.file.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    
    console.error('Error updating slider:', error);
    
    if (error.message.includes('Position already exists')) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Error updating slider',
      error: error.message
    });
  }
};

// Update slider status
const updateSliderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['Y', 'N'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Status must be Y or N'
      });
    }
    
    const slider = await Slider.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );
    
    if (!slider) {
      return res.status(404).json({
        success: false,
        message: 'Slider not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Slider status updated successfully',
      data: slider
    });
  } catch (error) {
    console.error('Error updating slider status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating slider status',
      error: error.message
    });
  }
};

// Delete slider
const deleteSlider = async (req, res) => {
  try {
    const { id } = req.params;
    
    const slider = await Slider.findById(id);
    if (!slider) {
      return res.status(404).json({
        success: false,
        message: 'Slider not found'
      });
    }
    
    // Delete image file
    const imagePath = path.join(__dirname, '../uploads/sliders', slider.image);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
    
    // Delete slider from database
    await Slider.findByIdAndDelete(id);
    
    res.status(200).json({
      success: true,
      message: 'Slider deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting slider:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting slider',
      error: error.message
    });
  }
};

// Get active sliders (for frontend display)
const getActiveSliders = async (req, res) => {
  try {
    const sliders = await Slider.find({ status: 'Y' }).sort({ position: 1 });
    
    res.status(200).json({
      success: true,
      message: 'Active sliders retrieved successfully',
      sliders: sliders
    });
  } catch (error) {
    console.error('Error fetching active sliders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching active sliders',
      error: error.message
    });
  }
};

module.exports = {
  getAllSliders,
  getSliderById,
  createSlider,
  updateSlider,
  updateSliderStatus,
  deleteSlider,
  getActiveSliders
};
