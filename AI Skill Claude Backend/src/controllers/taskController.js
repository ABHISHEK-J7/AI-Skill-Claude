const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

exports.create = asyncHandler(async (req, res) => {
  const task = await Task.create(req.body);
  res.status(201).json({ success: true, data: task });
});

exports.listAll = asyncHandler(async (_req, res) => {
  const tasks = await Task.find()
    .populate('courseId', 'title')
    .populate('moduleId', 'title')
    .populate('assignedUsers', 'name email role')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: tasks });
});

exports.trainerTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({
    assignedToRole: 'trainer',
    $or: [
      { assignedUsers: req.user._id },
      { assignedUsers: { $size: 0 } },
    ],
  })
    .populate('courseId', 'title')
    .populate('moduleId', 'title topics')
    .sort({ dueDate: 1, createdAt: -1 });
  res.json({ success: true, data: tasks });
});

exports.traineeTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({
    assignedToRole: 'trainee',
    $or: [
      { assignedUsers: req.user._id },
      { assignedUsers: { $size: 0 } },
    ],
  })
    .populate('courseId', 'title')
    .populate('moduleId', 'title')
    .sort({ dueDate: 1, createdAt: -1 });
  res.json({ success: true, data: tasks });
});

exports.getById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('courseId', 'title')
    .populate('moduleId', 'title topics')
    .populate('assignedUsers', 'name email role');
  if (!task) throw new ApiError(404, 'Task not found');
  res.json({ success: true, data: task });
});

exports.update = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!task) throw new ApiError(404, 'Task not found');
  res.json({ success: true, data: task });
});

exports.markComplete = asyncHandler(async (req, res) => {
  const { completionNotes } = req.body;
  const task = await Task.findById(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found');
  if (completionNotes) task.completionNotes = completionNotes;
  if (!task.completedBy.includes(req.user._id)) task.completedBy.push(req.user._id);
  if (task.assignedToRole === 'trainer') task.status = 'completed';
  await task.save();
  res.json({ success: true, data: task });
});

exports.remove = asyncHandler(async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw new ApiError(404, 'Task not found');
  res.json({ success: true, message: 'Task deleted' });
});
