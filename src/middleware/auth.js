const validKeys = new Set(
  (process.env.API_KEYS || '').split(',').map(k => k.trim()).filter(Boolean)
);

function authMiddleware(req, res, next) {
  const key = req.headers['x-api-key'];

  if (!key || !validKeys.has(key)) {
    return res.status(401).json({ error: 'Unauthorized: missing or invalid API key' });
  }

  req.apiKey = key;
  next();
}

module.exports = authMiddleware;
