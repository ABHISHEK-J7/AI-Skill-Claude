const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    moduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Module' },
    assignedToRole: {
      type: String,
      enum: ['trainer', 'trainee'],
      required: true,
    },
    assignedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    taskType: {
      type: String,
      enum: ['concept_delivery', 'practice', 'coding', 'api_project', 'prompt_task'],
      default: 'practice',
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'easy',
    },
    instructions: { type: String, default: '' },
    resources: [{ title: String, url: String }],
    dueDate: { type: Date },
    status: {
      type: String,
      enum: ['active', 'completed', 'archived'],
      default: 'active',
    },
    // trainer-side completion notes
    completionNotes: { type: String, default: '' },
    completedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
