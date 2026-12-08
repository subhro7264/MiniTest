const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('./asyncHandler');

exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401);
    throw new Error('Please log in to continue');
  }
  let id;
  try {
    ({ id } = jwt.verify(header.slice(7), process.env.JWT_SECRET));
  } catch {
    res.status(401);
    throw new Error('Your session has expired. Please log in again');
  }
  const user = await User.findById(id);
  if (!user) {
    res.status(401);
    throw new Error('This account no longer exists');
  }
  req.user = user;
  next();
});

exports.adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    res.status(403);
    return next(new Error('Admin access required'));
  }
  next();
};
