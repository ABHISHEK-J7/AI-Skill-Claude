const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
    response: { type: String, default: '' },
    isCorrect: { type: Boolean, default: null },
    awardedMarks: { type: Number, default: 0 },
  },
  { _id: false }
);

const testAttemptSchema = new mongoose.Schema(
  {
    mockTestId: { type: mongoose.Schema.Types.ObjectId, ref: 'MockTest', required: true },
    traineeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Random subset of questions selected when the attempt starts.
    selectedQuestions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    requestedCount: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    answers: [answerSchema],
    score: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['in_progress', 'submitted', 'evaluated'],
      default: 'in_progress',
    },
    startedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TestAttempt', testAttemptSchema);
