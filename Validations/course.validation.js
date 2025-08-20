const Joi = require('joi');

const AddCourseSchema = Joi.object({
  name: Joi.string().required(),
  duration: Joi.string().required(),
  actualFees: Joi.number().required(),
  discount: Joi.number().default(0),
  finalFees: Joi.number().required(),
  status: Joi.string().valid('Y', 'N').default('Y')
});

const UpdateCourseSchema = Joi.object({
  name: Joi.string().optional(),
  duration: Joi.string().optional(),
  actualFees: Joi.number().optional(),
  discount: Joi.number().optional(),
  finalFees: Joi.number().optional(),
  status: Joi.string().valid('Y', 'N').optional()
});

module.exports = { AddCourseSchema, UpdateCourseSchema };