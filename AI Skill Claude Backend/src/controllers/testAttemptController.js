const mongoose = require('mongoose');
const TestAttempt = require('../models/TestAttempt');
const MockTest = require('../models/MockTest');
const Question = require('../models/Question');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const ALLOWED_COUNTS = [15, 30, 60];

exports.start = asyncHandler(async (req, res) => {
  const { mockTestId, count } = req.body;
  const test = await MockTest.findById(mockTestId);
  if (!test || !test.isPublished) throw new ApiError(404, 'Test not available');

  // Resume existing in-progress attempt
  let attempt = await TestAttempt.findOne({
    mockTestId,
    traineeId: req.user._id,
    status: 'in_progress',
  });

  let resumed = false;
  let questions = [];

  if (attempt && attempt.selectedQuestions && attempt.selectedQuestions.length > 0) {
    resumed = true;
    const fetched = await Question.find({
      _id: { $in: attempt.selectedQuestions },
    }).select('-correctAnswer');
    const map = new Map(fetched.map((q) => [String(q._id), q]));
    questions = attempt.selectedQuestions.map((id) => map.get(String(id))).filter(Boolean);
  } else {
    // New attempt — sample N random questions
    const requestedCount = Number(count) || 15;
    const safeCount = ALLOWED_COUNTS.includes(requestedCount) ? requestedCount : 15;

    const available = await Question.countDocuments({ mockTestId: test._id });
    if (available === 0) throw new ApiError(400, 'This test has no questions yet');

    const pickN = Math.min(safeCount, available);

    const sampled = await Question.aggregate([
      { $match: { mockTestId: new mongoose.Types.ObjectId(String(mockTestId)) } },
      { $sample: { size: pickN } },
    ]);

    const selectedIds = sampled.map((q) => q._id);
    const totalMarks = sampled.reduce((s, q) => s + (Number(q.marks) || 1), 0);

    if (!attempt) {
      attempt = await TestAttempt.create({
        mockTestId,
        traineeId: req.user._id,
        selectedQuestions: selectedIds,
        requestedCount: safeCount,
        totalMarks,
        startedAt: new Date(),
      });
    } else {
      // legacy in-progress attempt with no selectedQuestions — backfill it
      attempt.selectedQuestions = selectedIds;
      attempt.requestedCount = safeCount;
      attempt.totalMarks = totalMarks;
      attempt.startedAt = new Date();
      await attempt.save();
    }

    // hide correctAnswer for trainees
    questions = sampled.map(({ correctAnswer, ...rest }) => rest);
  }

  res.json({
    success: true,
    data: {
      attempt,
      test,
      questions,
      resumed,
      availableQuestions: await Question.countDocuments({ mockTestId: test._id }),
    },
  });
});

exports.submit = asyncHandler(async (req, res) => {
  const { attemptId, answers } = req.body;
  const attempt = await TestAttempt.findById(attemptId);
  if (!attempt) throw new ApiError(404, 'Attempt not found');
  if (String(attempt.traineeId) !== String(req.user._id))
    throw new ApiError(403, 'Not your attempt');

  // Evaluate only against the questions selected for this attempt
  const idFilter = attempt.selectedQuestions && attempt.selectedQuestions.length
    ? { _id: { $in: attempt.selectedQuestions } }
    : { mockTestId: attempt.mockTestId };
  const questions = await Question.find(idFilter);
  const qMap = new Map(questions.map((q) => [String(q._id), q]));

  let score = 0;
  const evaluatedAnswers = (answers || []).map((a) => {
    const q = qMap.get(String(a.questionId));
    if (!q) return { ...a, isCorrect: false, awardedMarks: 0 };
    let isCorrect = null;
    let awardedMarks = 0;
    if (q.questionType === 'mcq') {
      isCorrect =
        String(a.response || '').trim().toLowerCase() ===
        String(q.correctAnswer || '').trim().toLowerCase();
      awardedMarks = isCorrect ? q.marks : 0;
    } else {
      // short_answer / coding: leave for manual review (default 0)
      awardedMarks = 0;
    }
    score += awardedMarks;
    return {
      questionId: q._id,
      response: a.response,
      isCorrect,
      awardedMarks,
    };
  });

  // Use the attempt's totalMarks (subset) — falls back to the test's totalMarks for legacy attempts.
  const denominator =
    attempt.totalMarks && attempt.totalMarks > 0
      ? attempt.totalMarks
      : (await MockTest.findById(attempt.mockTestId)).totalMarks || 0;

  attempt.answers = evaluatedAnswers;
  attempt.score = score;
  attempt.percentage = denominator ? Math.round((score / denominator) * 100) : 0;
  attempt.totalMarks = denominator;
  attempt.status = 'submitted';
  attempt.submittedAt = new Date();
  await attempt.save();

  res.json({ success: true, data: attempt });
});

exports.myResults = asyncHandler(async (req, res) => {
  const attempts = await TestAttempt.find({ traineeId: req.user._id })
    .populate({
      path: 'mockTestId',
      populate: { path: 'courseId', select: 'title' },
    })
    .sort({ submittedAt: -1 });
  res.json({ success: true, data: attempts });
});

exports.getResult = asyncHandler(async (req, res) => {
  const attempt = await TestAttempt.findById(req.params.id).populate({
    path: 'mockTestId',
    populate: { path: 'courseId', select: 'title' },
  });
  if (!attempt) throw new ApiError(404, 'Attempt not found');
  if (
    req.user.role === 'trainee' &&
    String(attempt.traineeId) !== String(req.user._id)
  )
    throw new ApiError(403, 'Forbidden');

  // Only fetch questions that were actually presented to this trainee.
  const idFilter = attempt.selectedQuestions && attempt.selectedQuestions.length
    ? { _id: { $in: attempt.selectedQuestions } }
    : { mockTestId: attempt.mockTestId._id };
  const questions = await Question.find(idFilter);
  res.json({ success: true, data: { attempt, questions } });
});
