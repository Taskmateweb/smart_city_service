const express = require('express');
const router = express.Router();

router.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'Traffic service',
    time: new Date().toISOString()
  });
});

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Traffic service',
    time: new Date().toISOString()
  });
});

// Avoid favicon 404 noise
router.get('/favicon.ico', (_req, res) => res.status(204).end());

module.exports = router;