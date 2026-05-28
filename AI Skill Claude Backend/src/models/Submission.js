const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
    traineeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    answerText: { type: String, default: '' },
    codeSnippet: { type: String, default: '' },
    githubLink: { type: String, default: '' },
    fileUrl: { type: String, default: '' },
    status: {
      type: String,
      enum: ['submitted', 'reviewed', 'rejected'],
      default: 'submitted',
    },
    marks: { type: Number, default: null },
    feedback: { type: String, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

submissionSchema.index({ taskId: 1, traineeId: 1 });

module.exports = mongoose.model('Submission', submissionSchema);
