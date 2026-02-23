const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema(
  {
    member: {
      type: String,
      enum: ['Me', 'Brother', 'Mother'],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    source: {
      type: String,
      enum: ['Salary', 'Freelance', 'Business', 'Other'],
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Income', incomeSchema);
