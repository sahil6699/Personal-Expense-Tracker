const express = require('express');
const Expense = require('../models/Expense');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { member, amount, category, description, date } = req.body;
    const expense = await Expense.create({
      member,
      amount,
      category,
      description,
      date,
    });
    res.status(201).json(expense);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to add expense' });
  }
});

router.get('/', async (req, res) => {
  try {
    const { member, category, startDate, endDate } = req.query;
    const query = {};

    if (member) query.member = member;
    if (category) query.category = category;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const expenses = await Expense.find(query).sort({ date: -1, createdAt: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch expenses' });
  }
});

router.get('/summary', async (_req, res) => {
  try {
    const [totalsByMember, totalsByCategory, grandTotal] = await Promise.all([
      Expense.aggregate([{ $group: { _id: '$member', total: { $sum: '$amount' } } }]),
      Expense.aggregate([{ $group: { _id: '$category', total: { $sum: '$amount' } } }]),
      Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);

    res.json({
      totalsByMember,
      totalsByCategory,
      grandTotal: grandTotal[0]?.total || 0,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch expense summary' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Expense.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    res.json({ message: 'Expense deleted' });
  } catch (error) {
    res.status(400).json({ message: 'Failed to delete expense' });
  }
});

module.exports = router;
