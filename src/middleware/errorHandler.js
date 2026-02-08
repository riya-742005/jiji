const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);

  // Supabase errors
  if (err.status) {
    return res.status(err.status).json({
      success: false,
      error: err.message,
      code: err.code,
    });
  }

  // Validation errors
  if (err.isJoi) {
    return res.status(400).json({
      success: false,
      error: 'Validation failed',
      details: err.details,
    });
  }

  // Default error
  res.status(500).json({
    success: false,
    error: 'Internal server error',
  });
};

module.exports = errorHandler;
