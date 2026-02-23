const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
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
    category: {
      type: String,
      enum: ['Food', 'Transport', 'Bills', 'Shopping', 'Health', 'Other'],
      required: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    date: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Expense', expenseSchema);
