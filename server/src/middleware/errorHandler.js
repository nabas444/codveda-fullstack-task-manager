// Centralised error-handling middleware — every controller just calls next(err)
// or throws, and this is the one place that turns it into a consistent JSON shape.
function errorHandler(err, req, res, next) {
  // Sequelize validation errors -> 400 with field-level messages
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      error: {
        message: 'Validation failed',
        details: err.errors.map((e) => e.message),
      },
    });
  }

  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'Internal server error' : err.message;

  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    error: { message },
  });
}

module.exports = errorHandler;
