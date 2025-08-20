const Joi = require("joi");

const AssignCourseSchema = Joi.object({
  student_id: Joi.string()
    .required()
    .messages({
      'string.empty': 'Student ID is required',
      'any.required': 'Student ID is required'
    }),

  course_id: Joi.alternatives().try(
    Joi.string(),
    Joi.array().items(Joi.string())
  ).required()
    .messages({
      'string.empty': 'Course ID is required',
      'any.required': 'Course ID is required'
    }),

  additionalDiscount: Joi.number()
    .min(0)
    .max(100)
    .optional()
    .messages({
      'number.min': 'Additional discount must be between 0 and 100',
      'number.max': 'Additional discount must be between 0 and 100'
    }),

  totalFee: Joi.number()
    .optional()
    .messages({
      'number.base': 'Total fee must be a number'
    }),

  paidAmount: Joi.number()
    .optional()
    .messages({
      'number.base': 'Paid amount must be a number'
    }),

  pendingAmount: Joi.number()
    .optional()
    .messages({
      'number.base': 'Pending amount must be a number'
    }),

  paymentMethod: Joi.string()
    .valid('cash', 'card', 'upi', 'bank transfer', 'other')
    .optional()
    .messages({
      'string.base': 'Payment method must be a string',
      'any.only': 'Payment method must be one of: cash, card, upi, bank transfer, other'
    }),

  paymentReference: Joi.string()
    .optional()
    .messages({
      'string.base': 'Payment reference must be a string'
    }),

  status: Joi.string()
    .valid('pending', 'paid')
    .optional()
    .messages({
      'string.base': 'Status must be a string',
      'any.only': 'Status must be either pending or paid'
    }),

  startDate: Joi.date()
    .required()
    .messages({
      'date.base': 'Start date must be a valid date',
      'any.required': 'Start date is required'
    }),

  endDate: Joi.date()
    .required()
    .greater(Joi.ref('startDate'))
    .messages({
      'date.base': 'End date must be a valid date',
      'date.greater': 'End date must be after start date',
      'any.required': 'End date is required'
    })
});

const UpdatePaymentSchema = Joi.object({
  paidAmount: Joi.number()
    .required()
    .greater(0)
    .messages({
      'number.base': 'Paid amount must be a number',
      'number.greater': 'Paid amount must be greater than 0',
      'any.required': 'Paid amount is required'
    }),
  paymentMethod: Joi.string()
    .valid('cash', 'card', 'upi', 'bank transfer', 'other')
    .required()
    .messages({
      'string.base': 'Payment method must be a string',
      'any.only': 'Payment method must be one of: cash, card, upi, bank transfer, other',
      'any.required': 'Payment method is required'
    }),
  paymentReference: Joi.string()
    .optional()
    .messages({
      'string.base': 'Payment reference must be a string'
    })
});

module.exports = {
  AssignCourseSchema,
  UpdatePaymentSchema
};