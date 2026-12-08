const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    options: {
      type: [String],
      validate: [(v) => v.length >= 2 && v.length <= 6 && v.every((o) => o.trim()), 'Provide 2 to 6 non-empty options'],
    },
    correctAnswer: { type: Number, required: true, min: 0 }, // index into options
    subject: { type: String, trim: true, default: 'General' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);
