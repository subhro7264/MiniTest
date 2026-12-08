const mongoose = require('mongoose');

// Each attempt keeps a snapshot of its questions, so history and results
// stay correct even if an admin later edits or deletes a question.
const itemSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
    text: String,
    options: [String],
    correctAnswer: Number,
    selected: { type: Number, default: null },
  },
  { _id: false }
);

const attemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [itemSchema],
    total: { type: Number, required: true },
    score: { type: Number, default: 0 },
    status: { type: String, enum: ['in-progress', 'submitted'], default: 'in-progress' },
    startedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true },
    submittedAt: Date,
    autoSubmitted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// A student can only have one unfinished attempt at a time.
attemptSchema.index({ user: 1 }, { unique: true, partialFilterExpression: { status: 'in-progress' } });

module.exports = mongoose.model('Attempt', attemptSchema);
