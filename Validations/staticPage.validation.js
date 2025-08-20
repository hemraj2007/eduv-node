const Joi = require('joi');

const AddStaticPageSchema = Joi.object({
  title: Joi.string().required().trim(),
  slug: Joi.string().required().trim().lowercase(),
  content: Joi.string().required(),
  status: Joi.string().valid('Y', 'N').default('Y')
});

const UpdateStaticPageSchema = Joi.object({
  title: Joi.string().trim(),
  slug: Joi.string().trim().lowercase(),
  content: Joi.string(),
  status: Joi.string().valid('Y', 'N')
});

module.exports = {
  AddStaticPageSchema,
  UpdateStaticPageSchema
};