const Module = require('../models/Module');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

exports.listByCourse = asyncHandler(async (req, res) => {
  const modules = await Module.find({ courseId: req.params.courseId }).sort({ order: 1 });
  res.json({ success: true, data: modules });
});

exports.create = asyncHandler(async (req, res) => {
  const mod = await Module.create(req.body);
  res.status(201).json({ success: true, data: mod });
});

exports.update = asyncHandler(async (req, res) => {
  const mod = await Module.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!mod) throw new ApiError(404, 'Module not found');
  res.json({ success: true, data: mod });
});

exports.remove = asyncHandler(async (req, res) => {
  const mod = await Module.findByIdAndDelete(req.params.id);
  if (!mod) throw new ApiError(404, 'Module not found');
  res.json({ success: true, message: 'Module deleted' });
});
