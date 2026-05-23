// Global error handler middleware
const errorHandler = (err, req, res, next) => {
  // Log in development only
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', err);
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Server Error',
  });
};

module.exports = errorHandler;
