// Mock auth middleware - in production, this would validate JWT tokens
const authMiddleware = (req, res, next) => {
  // For demo purposes, we'll add a user ID to the request
  // In production: verify JWT token from Authorization header
  
  const authHeader = req.headers.authorization;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    // Extract token and validate
    req.userId = process.env.DEMO_USER_ID || '550e8400-e29b-41d4-a716-446655440000';
  } else {
    // Demo mode - use default user
    req.userId = process.env.DEMO_USER_ID || '550e8400-e29b-41d4-a716-446655440000';
  }
  
  next();
};

module.exports = authMiddleware;
