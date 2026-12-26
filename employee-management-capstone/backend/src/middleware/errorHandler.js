module.exports = (error, req, res, next) => {
  console.error(JSON.stringify({ level: 'error', message: error.message, path: req.originalUrl, time: new Date().toISOString() }));
  if (error.code === 11000) return res.status(409).json({ success: false, message: 'An employee with this email already exists' });
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map(item => item.message);
    return res.status(400).json({ success: false, message: messages.join('. ') });
  }
  if (error.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid value supplied' });
  res.status(500).json({ success: false, message: 'Internal server error' });
};
