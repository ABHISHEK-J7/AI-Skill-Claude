const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    role: {
      type: String,
      enum: ['admin', 'trainer', 'trainee'],
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active',
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

batchSchema.index({ role: 1, name: 1 });

module.exports = mongoose.model('Batch', batchSchema);
