const Joi = require('joi');

const validateQuery = (req, res, next) => {
  const schema = Joi.object({
    query: Joi.string().trim().min(3).max(500).required(),
    limit: Joi.number().integer().min(1).max(20).optional(),
  });

  const { error, value } = schema.validate(req.body);

  if (error) {
    error.isJoi = true;
    return next(error);
  }

  req.body = value;
  next();
};

module.exports = validateQuery;
