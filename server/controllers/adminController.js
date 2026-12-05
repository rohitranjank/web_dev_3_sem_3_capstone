const Event = require('../models/Event');
const Booking = require('../models/Booking');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/stats
exports.getStats = asyncHandler(async (req, res) => {
  const [totalEvents, totalUsers, totalBookings, revenueAgg, recent] = await Promise.all([
    Event.countDocuments(),
    User.countDocuments({ role: 'user' }),
    Booking.countDocuments({ status: 'confirmed' }),

    Booking.aggregate([
      { $match: { status: 'confirmed' } },
      {
        $group: {
          _id: null,
          revenue: { $sum: '$totalAmount' },
          tickets: {
            $sum: {
              $cond: [
                { $isArray: '$seats' },
                { $size: '$seats' },
                {
                  $cond: [
                    { $isNumber: '$seats' },
                    '$seats',
                    0
                  ]
                }
              ]
            }
          }
        }
      }
    ]),

    Booking.find()
      .populate('user', 'name email')
      .populate('event', 'title')
      .sort({ createdAt: -1 })
      .limit(6),
  ]);

  res.json({
    totalEvents,
    totalUsers,
    totalBookings,
    revenue: revenueAgg[0]?.revenue || 0,
    ticketsSold: revenueAgg[0]?.tickets || 0,
    recentBookings: recent,
  });
});


// GET /api/admin/events  (all events incl. past ones)
exports.getAllEvents = asyncHandler(async (req, res) => {
  const events = await Event.find().sort({ date: -1 }).lean();
  res.json(events.map((e) => ({ ...e, bookedCount: e.bookedSeats.length, bookedSeats: undefined })));
});

// GET /api/admin/events/:id/attendees
exports.getAttendees = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).lean();
  if (!event) return res.status(404).json({ message: 'Event not found' });
  const bookings = await Booking.find({ event: req.params.id }).populate('user', 'name email').sort({ createdAt: -1 });
  res.json({ event: { _id: event._id, title: event.title, date: event.date, totalSeats: event.totalSeats }, bookings });
});
