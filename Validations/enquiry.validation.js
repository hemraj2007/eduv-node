const Joi = require('joi');

const AddEnquirySchema = Joi.object({
  full_name: Joi.string().required(),
  email: Joi.string().email().required(),
  phone_number: Joi.string().required(),
  course_id: Joi.string().required(),
  additional_message: Joi.string().allow('').optional(),
  status: Joi.string().valid('In Progress', 'New', 'Contacted', 'Converted', 'Closed').default('New'),
  status_description: Joi.string().allow('').optional(),
  priority: Joi.string().valid('high', 'medium', 'low').default('medium'),
  assigned_to: Joi.string().allow('').optional()
});

const UpdateEnquirySchema = Joi.object({
  full_name: Joi.string().optional(),
  email: Joi.string().email().optional(),
  phone_number: Joi.string().optional(),
  course_id: Joi.string().optional(),
  additional_message: Joi.string().allow('').optional(),
  status: Joi.string().valid('In Progress', 'New', 'Contacted', 'Converted', 'Closed').optional(),
  status_description: Joi.string().allow('').optional(),
  priority: Joi.string().valid('high', 'medium', 'low').optional(),
  assigned_to: Joi.string().allow('').optional()
});

module.exports = { AddEnquirySchema, UpdateEnquirySchema };