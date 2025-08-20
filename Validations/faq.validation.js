const Joi = require('joi');

const AddFAQSchema = Joi.object({
  question: Joi.string().required().trim(),
  answer: Joi.string().required().trim(),
  status: Joi.string().valid('Y', 'N').default('Y')
});

const UpdateFAQSchema = Joi.object({
  question: Joi.string().trim(),
  answer: Joi.string().trim(),
  status: Joi.string().valid('Y', 'N')
});

module.exports = {
  AddFAQSchema,
  UpdateFAQSchema
};