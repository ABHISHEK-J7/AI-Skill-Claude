// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, _next) {
  const status = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  if (status >= 500) console.error('[ERROR]', err);
  res.status(status).json({
    success: false,
    message,
    details: err.details || undefined,
  });
}

module.exports = errorHandler;
