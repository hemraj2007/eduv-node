const Joi = require('joi');

const AddStudentSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  mobile: Joi.string().pattern(/^\d{10}$/).required(),
  password: Joi.string().min(6).required(),
  gender: Joi.string().valid('Male', 'Female', 'Other').required(),
  dob: Joi.date().required(),
  address: Joi.string().required(),
  course_id: Joi.alternatives().try(
    Joi.string(),
    Joi.array().items(Joi.string())
  ).optional(),
  rollNumber: Joi.string().optional(),
  documents: Joi.array().items(Joi.string()).optional(),
  status: Joi.string().valid('Y', 'N').optional(),
});

const UpdateStudentSchema = Joi.object({
  name: Joi.string().optional(),
  email: Joi.string().email().optional(),
  mobile: Joi.string().pattern(/^\d{10}$/).optional(),
  password: Joi.string().min(6).optional(),
  gender: Joi.string().valid('Male', 'Female', 'Other').optional(),
  dob: Joi.date().optional(),
  address: Joi.string().optional(),
  course_id: Joi.alternatives().try(
    Joi.string(),
    Joi.array().items(Joi.string())
  ).optional(),
  rollNumber: Joi.string().optional(),
  documents: Joi.array().items(Joi.string()).optional(),
  status: Joi.string().valid('Y', 'N').optional(),
});

module.exports = { AddStudentSchema, UpdateStudentSchema };
