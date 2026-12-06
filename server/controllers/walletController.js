const User = require('../models/User');
const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');

const MIN_TOPUP = 10;
const MAX_TOPUP = 50000;
const UPI_RE = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,63}$/;

// GET /api/wallet  -> balance + latest transactions
exports.getWallet = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const transactions = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json({ balance: user.walletBalance || 0, transactions });
});

// POST /api/wallet/add  body: { amount, upiId }
exports.addMoney = asyncHandler(async (req, res) => {
  const amount = Number(req.body.amount);
  const upiId = (req.body.upiId || '').trim();
  if (!Number.isInteger(amount) || amount < MIN_TOPUP || amount > MAX_TOPUP) {
    return res.status(400).json({ message: `Enter a whole amount between ₹${MIN_TOPUP} and ₹${MAX_TOPUP}` });
  }
  if (!UPI_RE.test(upiId)) return res.status(400).json({ message: 'Enter a valid UPI ID, for example name@bank' });

  // $inc is atomic, so concurrent top-ups never overwrite each other
  const user = await User.findByIdAndUpdate(req.user._id, { $inc: { walletBalance: amount } }, { new: true });
  await Transaction.create({
    user: user._id,
    type: 'credit',
    amount,
    description: `Money added via UPI (${upiId})`,
    balanceAfter: user.walletBalance,
  });
  res.status(201).json({ balance: user.walletBalance, added: amount });
});
