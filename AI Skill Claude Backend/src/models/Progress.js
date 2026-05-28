const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    traineeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    completedModules: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Module' }],
    completedTasks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
    mockTestsCompleted: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MockTest' }],
    overallProgress: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

progressSchema.index({ traineeId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
