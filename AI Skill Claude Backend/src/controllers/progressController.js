const Progress = require('../models/Progress');
const Course = require('../models/Course');
const Module = require('../models/Module');
const Task = require('../models/Task');
const Submission = require('../models/Submission');
const TestAttempt = require('../models/TestAttempt');
const MockTest = require('../models/MockTest');
const asyncHandler = require('../utils/asyncHandler');

async function recomputeForTrainee(traineeId) {
  const courses = await Course.find();
  const out = [];
  for (const course of courses) {
    const modules = await Module.find({ courseId: course._id });
    const tasks = await Task.find({ courseId: course._id, assignedToRole: 'trainee' });
    const submissions = await Submission.find({
      taskId: { $in: tasks.map((t) => t._id) },
      traineeId,
    });
    const completedTasks = submissions.filter((s) => s.status === 'reviewed').map((s) => s.taskId);
    const mockTests = await MockTest.find({ courseId: course._id, isPublished: true });
    const attempts = await TestAttempt.find({
      mockTestId: { $in: mockTests.map((m) => m._id) },
      traineeId,
      status: { $in: ['submitted', 'evaluated'] },
    });

    const taskScore = tasks.length ? completedTasks.length / tasks.length : 1;
    const testScore = mockTests.length ? attempts.length / mockTests.length : 1;
    const overall = Math.round(((taskScore + testScore) / 2) * 100);

    const updated = await Progress.findOneAndUpdate(
      { traineeId, courseId: course._id },
      {
        traineeId,
        courseId: course._id,
        completedTasks,
        mockTestsCompleted: attempts.map((a) => a.mockTestId),
        completedModules: modules.slice(0, Math.floor((overall / 100) * modules.length)).map((m) => m._id),
        overallProgress: overall,
      },
      { upsert: true, new: true }
    );
    out.push(updated);
  }
  return out;
}

exports.getForTrainee = asyncHandler(async (req, res) => {
  const traineeId = req.params.traineeId;
  await recomputeForTrainee(traineeId);
  const progress = await Progress.find({ traineeId }).populate('courseId', 'title totalHours');
  res.json({ success: true, data: progress });
});

exports.updateProgress = asyncHandler(async (req, res) => {
  const { traineeId, courseId, completedModuleId } = req.body;
  const prog = await Progress.findOneAndUpdate(
    { traineeId, courseId },
    { $addToSet: { completedModules: completedModuleId } },
    { upsert: true, new: true }
  );
  res.json({ success: true, data: prog });
});

exports.recomputeForTrainee = recomputeForTrainee;
