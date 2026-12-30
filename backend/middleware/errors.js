function notFound(req, res) {
  res.status(404).json({ error: 'Route not found.' });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = Number(error.status || error.statusCode || (error.name === 'ValidationError' || error.name === 'CastError' ? 400 : error.code === 11000 ? 409 : 500));
  if (status >= 500) console.error('Request failed:', error.code || error.message || 'unknown');
  const message = error.code === 11000 ? 'A record with these details already exists.' : error.name === 'ValidationError' ? Object.values(error.errors).map((item) => item.message).join(' ') : error.message;
  res.status(status).json({ error: status >= 500 ? 'The server could not complete this request.' : message });
}

module.exports = { notFound, errorHandler };
