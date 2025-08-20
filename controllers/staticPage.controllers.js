const StaticPage = require('../models/staticPage.models');
const { AddStaticPageSchema, UpdateStaticPageSchema } = require('../Validations/staticPage.validation');
const { createPaginationResponse } = require('../middlewares/pagination');

// Create a new static page
exports.addStaticPage = async (req, res) => {
  try {
    const { error, value } = AddStaticPageSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    // Check if page with same slug already exists
    const existingPage = await StaticPage.findOne({ slug: value.slug });
    if (existingPage) {
      return res.status(400).json({ message: 'Page with this slug already exists' });
    }

    const newPage = new StaticPage({
      ...value,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });

    await newPage.save();

    res.status(201).json({
      message: 'Static page created successfully',
      page: newPage
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all static pages with filtering and pagination
exports.getAllStaticPages = async (req, res) => {
  try {
    const { search, status } = req.query;

    // Build filter object
    let filter = {};
    if (status && status !== 'all') filter.status = status;

    // Search by title or slug
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { slug: { $regex: search, $options: 'i' } }
      ];
    }

    // Get total count of ALL pages in database
    const totalPagesInDB = await StaticPage.countDocuments();

    // Get paginated data
    const { skip, limit, sort } = req;
    const data = await StaticPage.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // Count filtered results
    const filteredPages = await StaticPage.countDocuments(filter);

    // Create pagination response
    const response = createPaginationResponse(req, filteredPages, data);

    if (filteredPages === 0) {
      response.message = "No pages found";
    } else {
      response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalPagesInDB} total pages in database`;
    }

    res.status(200).json(response);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get static page by slug
exports.getStaticPageBySlug = async (req, res) => {
  try {
    const page = await StaticPage.findOne({ slug: req.params.slug });
    
    if (!page) {
      return res.status(404).json({ message: 'Page not found' });
    }
    
    res.status(200).json({
      message: 'Page fetched successfully',
      page
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update static page
exports.updateStaticPage = async (req, res) => {
  try {
    const { error, value } = UpdateStaticPageSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const pageId = req.params.id;

    const existingPage = await StaticPage.findById(pageId);
    if (!existingPage) {
      return res.status(404).json({ message: 'Page not found' });
    }

    // Check if new slug conflicts with existing pages
    if (value.slug && value.slug !== existingPage.slug) {
      const slugExists = await StaticPage.findOne({ 
        slug: value.slug,
        _id: { $ne: pageId }
      });
      if (slugExists) {
        return res.status(400).json({ message: 'Page with this slug already exists' });
      }
    }

    const updateData = {
      ...value,
      updatedAt: Date.now()
    };

    const updatedPage = await StaticPage.findByIdAndUpdate(
      pageId,
      updateData,
      { new: true }
    );

    res.status(200).json({
      message: 'Static page updated successfully',
      page: updatedPage
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete static page
exports.deleteStaticPage = async (req, res) => {
  try {
    const pageId = req.params.id;

    const existingPage = await StaticPage.findById(pageId);
    if (!existingPage) {
      return res.status(404).json({ message: 'Page not found' });
    }

    await StaticPage.findByIdAndDelete(pageId);

    res.status(200).json({
      message: 'Static page deleted successfully'
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};