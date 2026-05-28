const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    mockTestId: { type: mongoose.Schema.Types.ObjectId, ref: 'MockTest', required: true },
    questionText: { type: String, required: true },
    questionType: {
      type: String,
      enum: ['mcq', 'short_answer', 'coding'],
      default: 'mcq',
    },
    options: [{ type: String }],
    correctAnswer: { type: String, default: '' },
    marks: { type: Number, default: 1 },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'easy',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);
