const express = require('express');
const Income = require('../models/Income');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { member, amount, source, date } = req.body;
    const income = await Income.create({ member, amount, source, date });
    res.status(201).json(income);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to add income' });
  }
});

router.get('/', async (req, res) => {
  try {
    const query = {};
    if (req.query.member) query.member = req.query.member;

    const records = await Income.find(query).sort({ date: -1, createdAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch income' });
  }
});

router.get('/summary', async (_req, res) => {
  try {
    const [totalsByMember, totalFamilyIncome] = await Promise.all([
      Income.aggregate([{ $group: { _id: '$member', total: { $sum: '$amount' } } }]),
      Income.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);

    res.json({
      totalsByMember,
      totalFamilyIncome: totalFamilyIncome[0]?.total || 0,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch income summary' });
  }
});

module.exports = router;
