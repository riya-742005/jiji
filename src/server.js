const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const authMiddleware = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const jijiRoutes = require('./routes/jijiRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Serve static files (frontend UI)
app.use(express.static(path.join(__dirname, '../public')));

// Auth middleware
app.use(authMiddleware);

// Routes
app.use('/api', jijiRoutes);

// Welcome endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Jiji Backend Service',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      askJiji: 'POST /api/ask-jiji',
    },
    documentation: '/docs',
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.path,
  });
});

// Error handling middleware
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Jiji Backend running on http://localhost:${PORT}`);
  console.log(`📚 API available at http://localhost:${PORT}/api/ask-jiji`);
  console.log(`💚 Health check at http://localhost:${PORT}/api/health`);
});

module.exports = app;
