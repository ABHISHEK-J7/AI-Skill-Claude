const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    totalHours: { type: Number, default: 0 },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    tools: [{ type: String }],
    prerequisites: [{ type: String }],
    coverColor: { type: String, default: '#D97757' },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
