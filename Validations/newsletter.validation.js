const Joi = require('joi');

/**
 * Validation schema for newsletter subscription
 */
const subscribeNewsletterSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
      'string.empty': 'Email cannot be empty'
    })
});

/**
 * Validation schema for newsletter unsubscription
 */
const unsubscribeNewsletterSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required',
      'string.empty': 'Email cannot be empty'
    })
});

/**
 * Validation schema for updating newsletter status
 */
const updateNewsletterStatusSchema = Joi.object({
  status: Joi.string()
    .valid('Y', 'N')
    .required()
    .messages({
      'any.only': 'Status must be either Y or N',
      'any.required': 'Status is required',
      'string.empty': 'Status cannot be empty'
    })
});

/**
 * Validation schema for newsletter ID parameter
 */
const newsletterIdSchema = Joi.object({
  id: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({
      'string.pattern.base': 'Invalid newsletter subscription ID format',
      'any.required': 'Newsletter subscription ID is required'
    })
});

module.exports = {
  subscribeNewsletterSchema,
  unsubscribeNewsletterSchema,
  updateNewsletterStatusSchema,
  newsletterIdSchema
}; 