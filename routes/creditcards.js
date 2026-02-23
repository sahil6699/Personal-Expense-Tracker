const express = require('express');
const CreditCardBill = require('../models/CreditCardBill');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { member, cardName, billAmount, dueDate, paid } = req.body;
    const bill = await CreditCardBill.create({
      member,
      cardName,
      billAmount,
      dueDate,
      paid: Boolean(paid),
      paidAt: paid ? new Date() : null,
    });

    res.status(201).json(bill);
  } catch (error) {
    res.status(400).json({ message: error.message || 'Failed to add bill' });
  }
});

router.get('/', async (req, res) => {
  try {
    const query = {};
    if (req.query.member) query.member = req.query.member;
    if (req.query.paid === 'true') query.paid = true;
    if (req.query.paid === 'false') query.paid = false;

    const bills = await CreditCardBill.find(query).sort({ dueDate: 1, createdAt: -1 });
    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch credit card bills' });
  }
});

router.get('/summary', async (_req, res) => {
  try {
    const [totalOutstanding, unpaidByMember] = await Promise.all([
      CreditCardBill.aggregate([
        { $match: { paid: false } },
        { $group: { _id: null, total: { $sum: '$billAmount' } } },
      ]),
      CreditCardBill.aggregate([
        { $match: { paid: false } },
        { $group: { _id: '$member', total: { $sum: '$billAmount' } } },
      ]),
    ]);

    res.json({
      totalOutstanding: totalOutstanding[0]?.total || 0,
      unpaidByMember,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch credit card summary' });
  }
});

router.patch('/:id/pay', async (req, res) => {
  try {
    const bill = await CreditCardBill.findByIdAndUpdate(
      req.params.id,
      { paid: true, paidAt: new Date() },
      { new: true }
    );

    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    res.json(bill);
  } catch (error) {
    res.status(400).json({ message: 'Failed to mark bill as paid' });
  }
});

module.exports = router;
