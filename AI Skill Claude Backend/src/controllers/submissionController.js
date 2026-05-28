const Submission = require('../models/Submission');
const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

exports.create = asyncHandler(async (req, res) => {
  const { taskId, answerText, codeSnippet, githubLink, fileUrl } = req.body;
  const task = await Task.findById(taskId);
  if (!task) throw new ApiError(404, 'Task not found');

  let submission = await Submission.findOne({ taskId, traineeId: req.user._id });
  if (submission) {
    submission.answerText = answerText ?? submission.answerText;
    submission.codeSnippet = codeSnippet ?? submission.codeSnippet;
    submission.githubLink = githubLink ?? submission.githubLink;
    submission.fileUrl = fileUrl ?? submission.fileUrl;
    submission.status = 'submitted';
    submission.submittedAt = new Date();
    await submission.save();
  } else {
    submission = await Submission.create({
      taskId,
      traineeId: req.user._id,
      answerText,
      codeSnippet,
      githubLink,
      fileUrl,
    });
  }
  res.status(201).json({ success: true, data: submission });
});

exports.listByTask = asyncHandler(async (req, res) => {
  const submissions = await Submission.find({ taskId: req.params.taskId })
    .populate('traineeId', 'name email')
    .populate('reviewedBy', 'name email')
    .sort({ submittedAt: -1 });
  res.json({ success: true, data: submissions });
});

exports.listMine = asyncHandler(async (req, res) => {
  const submissions = await Submission.find({ traineeId: req.user._id })
    .populate({ path: 'taskId', populate: { path: 'courseId', select: 'title' } })
    .sort({ submittedAt: -1 });
  res.json({ success: true, data: submissions });
});

exports.listAll = asyncHandler(async (_req, res) => {
  const submissions = await Submission.find()
    .populate('taskId', 'title')
    .populate('traineeId', 'name email')
    .sort({ submittedAt: -1 });
  res.json({ success: true, data: submissions });
});

exports.giveFeedback = asyncHandler(async (req, res) => {
  const { marks, feedback, status } = req.body;
  const submission = await Submission.findById(req.params.id);
  if (!submission) throw new ApiError(404, 'Submission not found');
  if (marks !== undefined) submission.marks = marks;
  if (feedback !== undefined) submission.feedback = feedback;
  submission.status = status || 'reviewed';
  submission.reviewedBy = req.user._id;
  await submission.save();
  res.json({ success: true, data: submission });
});

exports.listForTrainer = asyncHandler(async (req, res) => {
  // submissions for tasks tied to courses the trainer is assigned to
  const trainerCourses = req.user.assignedCourses || [];
  const tasks = await Task.find({ courseId: { $in: trainerCourses }, assignedToRole: 'trainee' }).select('_id');
  const taskIds = tasks.map((t) => t._id);
  const submissions = await Submission.find({ taskId: { $in: taskIds } })
    .populate('taskId', 'title courseId')
    .populate('traineeId', 'name email')
    .sort({ submittedAt: -1 });
  res.json({ success: true, data: submissions });
});
