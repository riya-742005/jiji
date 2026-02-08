const express = require('express');
const router = express.Router();
const jijiController = require('../controllers/jijiController');
const validateQuery = require('../middleware/validation');

// POST /ask-jiji - Main endpoint for Jiji search & respond flow
router.post('/ask-jiji', validateQuery, jijiController.askJiji);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend service is running',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
