const Event = require('../models/Event');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');
const { isValidSeat } = require('../utils/seats');

// POST /api/bookings   body: { eventId, seats: ["A1","A2"] }
// Pays from the wallet: reserve seats -> debit wallet -> save booking (rolled back on failure)
exports.createBooking = asyncHandler(async (req, res) => {
  const { eventId, seats } = req.body;
  if (!eventId || !Array.isArray(seats) || seats.length < 1 || seats.length > 6) {
    return res.status(400).json({ message: 'Select between 1 and 6 seats' });
  }
  const unique = [...new Set(seats)];
  if (unique.length !== seats.length) return res.status(400).json({ message: 'Duplicate seats selected' });

  const event = await Event.findById(eventId);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  if (event.date < new Date()) return res.status(400).json({ message: 'This event has already taken place' });
  if (!unique.every((s) => isValidSeat(s, event.totalSeats))) {
    return res.status(400).json({ message: 'Invalid seat selected' });
  }
  const amount = unique.length * event.price;

  // 1) Reserve seats atomically - succeeds only if NONE of them are already booked
  const reserved = await Event.findOneAndUpdate(
    { _id: eventId, bookedSeats: { $nin: unique } },
    { $push: { bookedSeats: { $each: unique } } },
    { new: true }
  );
  if (!reserved) {
    return res.status(409).json({ message: 'Some seats were just booked by someone else. Please pick again.' });
  }
  const releaseSeats = () => Event.updateOne({ _id: eventId }, { $pullAll: { bookedSeats: unique } });

  // 2) Pay from wallet atomically - succeeds only if the balance covers the amount
  const payer = await User.findOneAndUpdate(
    { _id: req.user._id, walletBalance: { $gte: amount } },
    { $inc: { walletBalance: -amount } },
    { new: true }
  );
  if (!payer) {
    await releaseSeats();
    return res.status(402).json({ message: 'Insufficient wallet balance. Please add money to your wallet.' });
  }

  // 3) Save booking + wallet transaction
  let booking;
  try {
    booking = await Booking.create({ user: req.user._id, event: eventId, seats: unique, totalAmount: amount });
    if (amount > 0) {
      await Transaction.create({
        user: req.user._id,
        type: 'debit',
        amount,
        description: `Booked ${unique.length} seat(s) for ${event.title}`,
        balanceAfter: payer.walletBalance,
        booking: booking._id,
      });
    }
    res.status(201).json({ booking, walletBalance: payer.walletBalance });
  } catch (err) {
    // rollback everything so the user is never charged without a booking
    if (booking) await Booking.deleteOne({ _id: booking._id });
    await User.updateOne({ _id: req.user._id }, { $inc: { walletBalance: amount } });
    await releaseSeats();
    throw err;
  }
});

// GET /api/bookings/my
exports.getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('event', 'title date venue city image category')
    .sort({ createdAt: -1 });
  res.json(bookings);
});

// PUT /api/bookings/:id/cancel  - releases the seats and refunds the amount to the wallet
exports.cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id }).populate('event');
  if (!booking) return res.status(404).json({ message: 'Booking not found' });
  if (booking.status === 'cancelled') return res.status(400).json({ message: 'Booking is already cancelled' });
  if (booking.event && booking.event.date < new Date()) {
    return res.status(400).json({ message: 'Past events cannot be cancelled' });
  }

  booking.status = 'cancelled';
  await booking.save();
  if (booking.event) {
    await Event.updateOne({ _id: booking.event._id }, { $pullAll: { bookedSeats: booking.seats } });
  }

  const user = await User.findByIdAndUpdate(req.user._id, { $inc: { walletBalance: booking.totalAmount } }, { new: true });
  if (booking.totalAmount > 0) {
    await Transaction.create({
      user: user._id,
      type: 'credit',
      amount: booking.totalAmount,
      description: `Refund for cancelled booking${booking.event ? ` - ${booking.event.title}` : ''}`,
      balanceAfter: user.walletBalance,
      booking: booking._id,
    });
  }
  res.json({ booking, refunded: booking.totalAmount, walletBalance: user.walletBalance });
});
