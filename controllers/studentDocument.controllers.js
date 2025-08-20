const StudentDocument = require('../models/studentDocument.models');
const Student = require('../models/student.models');
const fs = require('fs');
const path = require('path');

// Upload student documents
exports.uploadDocuments = async (req, res) => {
  try {
    const { student_id, document_type } = req.body;

    // Check if student_id is provided
    if (!student_id) {
      return res.status(400).json({
        success: false,
        message: 'Student ID is required'
      });
    }

    // Check if student exists
    const studentExists = await Student.findById(student_id);
    if (!studentExists) {
      return res.status(404).json({ 
        success: false,
        message: 'Student not found' 
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ 
        success: false,
        message: 'No files uploaded' 
      });
    }

    // Validate document_type - default to 'image' if not provided or invalid
    const validDocumentType = ['image', 'pdf'].includes(document_type) ? document_type : 'image';

    const documents = req.files.map(file => ({
      file_path: file.filename,
      document_type: validDocumentType
    }));

    const newDocuments = new StudentDocument({
      student_id: student_id,
      documents,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });

    await newDocuments.save();

    res.status(201).json({
      success: true,
      message: 'Documents uploaded successfully',
      documents: newDocuments
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: err.message 
    });
  }
};

// Get all documents with filtering
exports.getAllDocuments = async (req, res) => {
  try {
    const { student_id, document_type } = req.query;

    // Build filter object
    let filter = {};
    if (student_id) filter.student_id = student_id;
    if (document_type) filter.documents = { $elemMatch: { document_type } };

    // Get all documents
    const documents = await StudentDocument.find(filter)
      .populate('student_id', 'name email')
      .sort({ createdAt: -1 });

    if (documents.length === 0) {
      return res.status(200).json({
        success: true,
        message: "No documents found",
        data: []
      });
    }

    res.status(200).json({
      success: true,
      message: "Documents fetched successfully",
      data: documents
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: err.message 
    });
  }
};

// Get documents by student ID
exports.getDocumentsByStudentId = async (req, res) => {
  try {
    // Get student ID from either params or query
    const studentId = req.params.studentId || req.query.student_id;
    
    if (!studentId) {
      return res.status(400).json({ 
        success: false,
        message: 'Student ID is required' 
      });
    }

    // Check if student exists
    const studentExists = await Student.findById(studentId);
    if (!studentExists) {
      return res.status(404).json({ 
        success: false,
        message: 'Student not found' 
      });
    }

    // Find documents for this student
    const documents = await StudentDocument.find({ student_id: studentId })
      .populate('student_id', 'name email');
    
    // Return empty array instead of 404 error if no documents found
    if (!documents || documents.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No documents found for this student',
        data: []
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Documents fetched successfully',
      data: documents
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: err.message 
    });
  }
};

// Delete document
exports.deleteDocument = async (req, res) => {
  try {
    const { documentId } = req.params;
    const { fileIndex } = req.body;

    const document = await StudentDocument.findById(documentId);
    if (!document) {
      return res.status(404).json({ 
        success: false,
        message: 'Document not found' 
      });
    }

    if (fileIndex < 0 || fileIndex >= document.documents.length) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid file index' 
      });
    }

    // Delete file from storage
    const filePath = path.join(__dirname, '..', 'uploads', document.documents[fileIndex].file_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Remove file from documents array
    document.documents.splice(fileIndex, 1);
    document.updatedAt = Date.now();

    // If no documents left, delete the entire record
    if (document.documents.length === 0) {
      await StudentDocument.findByIdAndDelete(documentId);
      return res.status(200).json({ 
        success: true,
        message: 'Document record deleted successfully' 
      });
    }

    // Save updated document
    await document.save();

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully',
      data: document
    });
  } catch (err) {
    res.status(500).json({ 
      success: false,
      message: 'Server error', 
      error: err.message 
    });
  }
};