const User = require('../models/User');
const Course = require('../models/Course');
const MockTest = require('../models/MockTest');
const Submission = require('../models/Submission');
const Task = require('../models/Task');
const TestAttempt = require('../models/TestAttempt');
const Progress = require('../models/Progress');
const asyncHandler = require('../utils/asyncHandler');

exports.adminStats = asyncHandler(async (_req, res) => {
  const [
    totalCourses,
    totalTrainers,
    totalTrainees,
    totalMockTests,
    publishedTests,
    pendingSubmissions,
    totalTasks,
  ] = await Promise.all([
    Course.countDocuments(),
    User.countDocuments({ role: 'trainer' }),
    User.countDocuments({ role: 'trainee' }),
    MockTest.countDocuments(),
    MockTest.countDocuments({ isPublished: true }),
    Submission.countDocuments({ status: 'submitted' }),
    Task.countDocuments(),
  ]);

  const recentSubmissions = await Submission.find()
    .populate('traineeId', 'name email')
    .populate('taskId', 'title')
    .sort({ submittedAt: -1 })
    .limit(8);

  const recentAttempts = await TestAttempt.find({ status: { $in: ['submitted', 'evaluated'] } })
    .populate('traineeId', 'name email')
    .populate('mockTestId', 'title')
    .sort({ submittedAt: -1 })
    .limit(8);

  const courseProgress = await Course.aggregate([
    {
      $lookup: {
        from: 'progresses',
        localField: '_id',
        foreignField: 'courseId',
        as: 'progresses',
      },
    },
    {
      $project: {
        title: 1,
        avgProgress: { $avg: '$progresses.overallProgress' },
        trainees: { $size: '$progresses' },
      },
    },
  ]);

  res.json({
    success: true,
    data: {
      totals: {
        totalCourses,
        totalTrainers,
        totalTrainees,
        totalMockTests,
        publishedTests,
        pendingSubmissions,
        totalTasks,
      },
      courseProgress,
      recentSubmissions,
      recentAttempts,
    },
  });
});

exports.trainerStats = asyncHandler(async (req, res) => {
  const assigned = req.user.assignedCourses || [];
  const [tasks, completedTasks, courses] = await Promise.all([
    Task.countDocuments({ assignedUsers: req.user._id, assignedToRole: 'trainer' }),
    Task.countDocuments({
      assignedUsers: req.user._id,
      assignedToRole: 'trainer',
      status: 'completed',
    }),
    Course.find({ _id: { $in: assigned } }),
  ]);

  const traineeTaskIds = await Task.find({
    courseId: { $in: assigned },
    assignedToRole: 'trainee',
  }).select('_id');
  const submissionCount = await Submission.countDocuments({
    taskId: { $in: traineeTaskIds.map((t) => t._id) },
  });
  const pendingReview = await Submission.countDocuments({
    taskId: { $in: traineeTaskIds.map((t) => t._id) },
    status: 'submitted',
  });

  res.json({
    success: true,
    data: {
      assignedCourses: courses,
      tasks,
      completedTasks,
      submissionCount,
      pendingReview,
    },
  });
});

exports.traineeStats = asyncHandler(async (req, res) => {
  const [tasks, submissions, attempts, progress] = await Promise.all([
    Task.countDocuments({
      assignedToRole: 'trainee',
      $or: [{ assignedUsers: req.user._id }, { assignedUsers: { $size: 0 } }],
    }),
    Submission.find({ traineeId: req.user._id }),
    TestAttempt.find({ traineeId: req.user._id, status: { $in: ['submitted', 'evaluated'] } })
      .populate('mockTestId', 'title totalMarks'),
    Progress.find({ traineeId: req.user._id }).populate('courseId', 'title'),
  ]);

  const avg = progress.length
    ? Math.round(progress.reduce((s, p) => s + p.overallProgress, 0) / progress.length)
    : 0;

  res.json({
    success: true,
    data: {
      tasks,
      submissions: submissions.length,
      reviewedSubmissions: submissions.filter((s) => s.status === 'reviewed').length,
      attempts,
      progress,
      overallProgress: avg,
    },
  });
});
