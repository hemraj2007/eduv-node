const Joi = require('joi');

const AddStudentDocumentSchema = Joi.object({
  student_id: Joi.string().required().hex().length(24),
  document_type: Joi.string().valid('image', 'pdf').required()
});

const UpdateStudentDocumentSchema = Joi.object({
  document_type: Joi.string().valid('image', 'pdf')
});

module.exports = {
  AddStudentDocumentSchema,
  UpdateStudentDocumentSchema
};