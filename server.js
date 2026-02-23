require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');

const Expense = require('./models/Expense');
const Income = require('./models/Income');
const CreditCardBill = require('./models/CreditCardBill');

const expensesRouter = require('./routes/expenses');
const incomeRouter = require('./routes/income');
const creditcardsRouter = require('./routes/creditcards');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI in .env');
  process.exit(1);
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/expenses', expensesRouter);
app.use('/api/income', incomeRouter);
app.use('/api/creditcards', creditcardsRouter);

app.get('/api/dashboard', async (req, res) => {
  try {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [
      totalIncomeAgg,
      totalExpenseAgg,
      monthlyMemberSpend,
      topCategories,
      upcomingUnpaidBills,
      totalOutstandingAgg,
      memberIncomeAgg,
      memberExpenseAgg,
    ] = await Promise.all([
      Income.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
      Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
      Expense.aggregate([
        { $match: { date: { $gte: startOfMonth } } },
        { $group: { _id: '$member', total: { $sum: '$amount' } } },
      ]),
      Expense.aggregate([
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
      ]),
      CreditCardBill.find({ paid: false }).sort({ dueDate: 1 }).limit(10),
      CreditCardBill.aggregate([
        { $match: { paid: false } },
        { $group: { _id: null, total: { $sum: '$billAmount' } } },
      ]),
      Income.aggregate([{ $group: { _id: '$member', total: { $sum: '$amount' } } }]),
      Expense.aggregate([{ $group: { _id: '$member', total: { $sum: '$amount' } } }]),
    ]);

    const totalIncome = totalIncomeAgg[0]?.total || 0;
    const totalExpenses = totalExpenseAgg[0]?.total || 0;
    const familyBalance = totalIncome - totalExpenses;
    const totalOutstanding = totalOutstandingAgg[0]?.total || 0;

    const members = ['Me', 'Brother', 'Mother'];
    const incomeMap = Object.fromEntries(memberIncomeAgg.map((item) => [item._id, item.total]));
    const expenseMap = Object.fromEntries(memberExpenseAgg.map((item) => [item._id, item.total]));

    const memberBalances = members.map((member) => {
      const incomeTotal = incomeMap[member] || 0;
      const expenseTotal = expenseMap[member] || 0;
      return {
        member,
        income: incomeTotal,
        expenses: expenseTotal,
        balance: incomeTotal - expenseTotal,
      };
    });

    res.json({
      totalIncome,
      totalExpenses,
      familyBalance,
      monthlyMemberSpend,
      topCategories,
      upcomingUnpaidBills,
      totalOutstanding,
      memberBalances,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Failed to load dashboard summary.' });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB Atlas');
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  });
