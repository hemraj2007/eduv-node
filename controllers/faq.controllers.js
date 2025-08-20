const FAQ = require('../models/faq.models');
const { AddFAQSchema, UpdateFAQSchema } = require('../Validations/faq.validation');
const { createPaginationResponse } = require('../middlewares/pagination');

// Create a new FAQ
exports.addFAQ = async (req, res) => {
  try {
    const { error, value } = AddFAQSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const newFAQ = new FAQ({
      ...value,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });

    await newFAQ.save();

    res.status(201).json({
      message: 'FAQ created successfully',
      faq: newFAQ
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all FAQs with filtering and pagination
exports.getAllFAQs = async (req, res) => {
  try {
    const { search, status } = req.query;

    // Build filter object
    let filter = {};
    if (status && status !== 'all') filter.status = status;

    // Search by question or answer
    if (search) {
      filter.$or = [
        { question: { $regex: search, $options: 'i' } },
        { answer: { $regex: search, $options: 'i' } }
      ];
    }

    // Get total count of ALL FAQs in database
    const totalFAQsInDB = await FAQ.countDocuments();

    // Get paginated data
    const { skip, limit, sort } = req;
    const data = await FAQ.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // Count filtered results
    const filteredFAQs = await FAQ.countDocuments(filter);

    // Create pagination response
    const response = createPaginationResponse(req, filteredFAQs, data);

    if (filteredFAQs === 0) {
      response.message = "No FAQs found";
    } else {
      response.message = `Showing ${response.pagination.showing.from} to ${response.pagination.showing.to} of ${totalFAQsInDB} total FAQs in database`;
    }

    res.status(200).json(response);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get FAQ by ID
exports.getFAQById = async (req, res) => {
  try {
    const faq = await FAQ.findById(req.params.id);
    
    if (!faq) {
      return res.status(404).json({ message: 'FAQ not found' });
    }
    
    res.status(200).json({
      message: 'FAQ fetched successfully',
      faq
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update FAQ
exports.updateFAQ = async (req, res) => {
  try {
    const { error, value } = UpdateFAQSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const faqId = req.params.id;

    const existingFAQ = await FAQ.findById(faqId);
    if (!existingFAQ) {
      return res.status(404).json({ message: 'FAQ not found' });
    }

    const updateData = {
      ...value,
      updatedAt: Date.now()
    };

    const updatedFAQ = await FAQ.findByIdAndUpdate(
      faqId,
      updateData,
      { new: true }
    );

    res.status(200).json({
      message: 'FAQ updated successfully',
      faq: updatedFAQ
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Delete FAQ
exports.deleteFAQ = async (req, res) => {
  try {
    const faqId = req.params.id;

    const existingFAQ = await FAQ.findById(faqId);
    if (!existingFAQ) {
      return res.status(404).json({ message: 'FAQ not found' });
    }

    await FAQ.findByIdAndDelete(faqId);

    res.status(200).json({
      message: 'FAQ deleted successfully'
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};