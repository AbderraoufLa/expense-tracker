const mongoose = require('mongoose');

const expenseSchema = mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  title: {
    type: String,
    required: [false, 'Please add a text value'],
  },
  amount: {
    type: Number,
    required: [true, 'Please add an amount'],
  },
  category: {
    type: String,
    required: [true, 'Please assign a category'],
  },
  date: {
    type: Date,
    required: [true, 'Please add a date'],
  },
  note: {
    type: String,
    required: false,
  },
  receiptUrl: {
    type: String,
    required: false,
  },
  isRecurring: {
    type: Boolean,
    default: false,
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('Expense', expenseSchema);
