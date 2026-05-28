const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

exports.list = asyncHandler(async (req, res) => {
  const { role, q } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (q) filter.$or = [
    { name: { $regex: q, $options: 'i' } },
    { email: { $regex: q, $options: 'i' } },
  ];
  const users = await User.find(filter)
    .populate('assignedCourses', 'title')
    .populate('batchId', 'name role')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: users });
});

exports.create = asyncHandler(async (req, res) => {
  const { name, email, password, role, assignedCourses, status } = req.body;
  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'Email already exists');
  const user = await User.create({
    name,
    email,
    password,
    role,
    assignedCourses: assignedCourses || [],
    status: status || 'active',
  });
  res.status(201).json({ success: true, data: user });
});

exports.update = asyncHandler(async (req, res) => {
  const { name, email, role, assignedCourses, status, bio, password, batchId } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (name !== undefined) user.name = name;
  if (email !== undefined) user.email = email;
  if (role !== undefined) user.role = role;
  if (assignedCourses !== undefined) user.assignedCourses = assignedCourses;
  if (status !== undefined) user.status = status;
  if (bio !== undefined) user.bio = bio;
  if (batchId !== undefined) user.batchId = batchId || null;
  if (password) user.password = password;
  await user.save();
  res.json({ success: true, data: user });
});

exports.remove = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, message: 'User deleted' });
});

exports.getById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate('assignedCourses', 'title');
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ success: true, data: user });
});
