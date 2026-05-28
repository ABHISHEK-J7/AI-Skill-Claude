const MockTest = require('../models/MockTest');
const Question = require('../models/Question');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

exports.create = asyncHandler(async (req, res) => {
  const { questions = [], ...mockData } = req.body;
  mockData.createdBy = req.user._id;
  mockData.totalMarks = questions.reduce((s, q) => s + (q.marks || 1), 0);
  const mockTest = await MockTest.create(mockData);
  if (questions.length) {
    const docs = questions.map((q) => ({ ...q, mockTestId: mockTest._id }));
    await Question.insertMany(docs);
  }
  res.status(201).json({ success: true, data: mockTest });
});

exports.listAll = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'trainer') filter.visibility = 'trainer_visible';
  const tests = await MockTest.find(filter)
    .populate('courseId', 'title')
    .populate('moduleId', 'title')
    .sort({ createdAt: -1 });

  // attach question count
  const withCounts = await Promise.all(
    tests.map(async (t) => {
      const qCount = await Question.countDocuments({ mockTestId: t._id });
      return { ...t.toObject(), questionCount: qCount };
    })
  );
  res.json({ success: true, data: withCounts });
});

exports.listForTrainee = asyncHandler(async (_req, res) => {
  const tests = await MockTest.find({ isPublished: true })
    .populate('courseId', 'title')
    .populate('moduleId', 'title')
    .sort({ createdAt: -1 });
  const withCounts = await Promise.all(
    tests.map(async (t) => {
      const qCount = await Question.countDocuments({ mockTestId: t._id });
      return { ...t.toObject(), questionCount: qCount };
    })
  );
  res.json({ success: true, data: withCounts });
});

exports.listByCourse = asyncHandler(async (req, res) => {
  const filter = { courseId: req.params.courseId };
  if (req.user && req.user.role === 'trainee') filter.isPublished = true;
  if (req.user && req.user.role === 'trainer') filter.visibility = 'trainer_visible';
  const tests = await MockTest.find(filter)
    .populate('courseId', 'title')
    .populate('moduleId', 'title');
  res.json({ success: true, data: tests });
});

exports.getById = asyncHandler(async (req, res) => {
  const test = await MockTest.findById(req.params.id)
    .populate('courseId', 'title')
    .populate('moduleId', 'title');
  if (!test) throw new ApiError(404, 'Mock test not found');
  // Trainees should not see correctAnswer; admins/trainers see everything
  const projection = req.user && req.user.role === 'trainee' ? '-correctAnswer' : '';
  const questions = await Question.find({ mockTestId: test._id }).select(projection);
  res.json({ success: true, data: { test, questions, questionCount: questions.length } });
});

exports.update = asyncHandler(async (req, res) => {
  const { questions, ...data } = req.body;
  const test = await MockTest.findByIdAndUpdate(req.params.id, data, {
    new: true,
    runValidators: true,
  });
  if (!test) throw new ApiError(404, 'Mock test not found');
  if (Array.isArray(questions)) {
    await Question.deleteMany({ mockTestId: test._id });
    if (questions.length) {
      const docs = questions.map((q) => ({ ...q, mockTestId: test._id }));
      await Question.insertMany(docs);
      test.totalMarks = questions.reduce((s, q) => s + (q.marks || 1), 0);
      await test.save();
    }
  }
  res.json({ success: true, data: test });
});

exports.remove = asyncHandler(async (req, res) => {
  const test = await MockTest.findByIdAndDelete(req.params.id);
  if (!test) throw new ApiError(404, 'Mock test not found');
  await Question.deleteMany({ mockTestId: req.params.id });
  res.json({ success: true, message: 'Mock test deleted' });
});

exports.togglePublish = asyncHandler(async (req, res) => {
  const test = await MockTest.findById(req.params.id);
  if (!test) throw new ApiError(404, 'Mock test not found');
  test.isPublished =
    typeof req.body.isPublished === 'boolean' ? req.body.isPublished : !test.isPublished;
  await test.save();
  res.json({ success: true, data: test });
});
