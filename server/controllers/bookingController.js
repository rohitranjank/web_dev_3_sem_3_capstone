const Event = require('../models/Event');
const Booking = require('../models/Booking');
const asyncHandler = require('../utils/asyncHandler');
const { isValidSeat } = require('../utils/seats');

// POST /api/bookings   body: { eventId, seats: ["A1","A2"] }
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

  // Atomic update: succeeds only if NONE of the seats are already booked (prevents double booking)
  const updated = await Event.findOneAndUpdate(
    { _id: eventId, bookedSeats: { $nin: unique } },
    { $push: { bookedSeats: { $each: unique } } },
    { new: true }
  );
  if (!updated) {
    return res.status(409).json({ message: 'Some seats were just booked by someone else. Please pick again.' });
  }

  try {
    const booking = await Booking.create({
      user: req.user._id,
      event: eventId,
      seats: unique,
      totalAmount: unique.length * event.price,
    });
    res.status(201).json(booking);
  } catch (err) {
    await Event.updateOne({ _id: eventId }, { $pullAll: { bookedSeats: unique } }); // rollback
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

// PUT /api/bookings/:id/cancel  - cancels and releases the seats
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
  res.json(booking);
});
