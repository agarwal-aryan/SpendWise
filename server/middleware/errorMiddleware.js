export function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, _req, res, _next) {
  let status = error.statusCode || 500;
  let message = error.message || 'An unexpected server error occurred.';
  if (error.name === 'ValidationError') {
    status = 400;
    message = Object.values(error.errors).map((item) => item.message).join(' ');
  } else if (error.code === 11000) {
    status = 409;
    message = 'A record with these details already exists.';
  } else if (error.name === 'CastError') {
    status = 400;
    message = 'The requested record ID is invalid.';
  }
  if (status >= 500) console.error(error);
  res.status(status).json({ message: status >= 500 ? 'An unexpected server error occurred.' : message });
}
