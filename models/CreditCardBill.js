const mongoose = require('mongoose');

const creditCardBillSchema = new mongoose.Schema(
  {
    member: {
      type: String,
      enum: ['Me', 'Brother', 'Mother'],
      required: true,
    },
    cardName: {
      type: String,
      required: true,
      trim: true,
    },
    billAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    paid: {
      type: Boolean,
      default: false,
    },
    paidAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CreditCardBill', creditCardBillSchema);
