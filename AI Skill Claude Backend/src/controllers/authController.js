const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');
const ApiError = require('../utils/ApiError');

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'Email already registered');

  const user = await User.create({
    name,
    email,
    password,
    role: role || 'trainee',
  });

  res.status(201).json({
    success: true,
    data: {
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
      token: generateToken(user),
    },
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new ApiError(401, 'Invalid credentials');
  const isMatch = await user.matchPassword(password);
  if (!isMatch) throw new ApiError(401, 'Invalid credentials');
  if (user.status === 'inactive') throw new ApiError(403, 'Account is inactive');

  res.json({
    success: true,
    data: {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        assignedCourses: user.assignedCourses,
      },
      token: generateToken(user),
    },
  });
});

exports.getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('assignedCourses', 'title totalHours');
  res.json({ success: true, data: user });
});
