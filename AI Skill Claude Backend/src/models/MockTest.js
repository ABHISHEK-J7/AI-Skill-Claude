const mongoose = require('mongoose');

const mockTestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    moduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Module' },
    durationMinutes: { type: Number, default: 30 },
    totalMarks: { type: Number, default: 0 },
    passMarks: { type: Number, default: 0 },
    visibility: {
      type: String,
      enum: ['trainee_only', 'trainer_visible'],
      default: 'trainee_only',
    },
    isPublished: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MockTest', mockTestSchema);
