const Event = require('../models/Event');
const Booking = require('../models/Booking');
const asyncHandler = require('../utils/asyncHandler');
const { isValidSeat, MAX_SEATS } = require('../utils/seats');

const CATEGORIES = ['Movie', 'Concert', 'Sports', 'Comedy', 'Theatre', 'Workshop'];

const validateEvent = (b) => {
  if (!b.title || !b.title.trim()) return 'Title is required';
  if (!b.description || !b.description.trim()) return 'Description is required';
  if (!CATEGORIES.includes(b.category)) return 'Choose a valid category';
  if (!b.city || !b.city.trim()) return 'City is required';
  if (!b.venue || !b.venue.trim()) return 'Venue is required';
  if (!b.date || isNaN(new Date(b.date))) return 'A valid date and time is required';
  if (b.price === undefined || b.price === '' || Number(b.price) < 0) return 'Price must be 0 or more';
  const seats = Number(b.totalSeats);
  if (!Number.isInteger(seats) || seats < 10 || seats > MAX_SEATS) return `Total seats must be between 10 and ${MAX_SEATS}`;
  return null;
};

const withSeatsLeft = (e) => ({ ...e, seatsLeft: e.totalSeats - e.bookedSeats.length, bookedSeats: undefined });

// GET /api/events?search=&category=&city=   (public, upcoming events only)
exports.getEvents = asyncHandler(async (req, res) => {
  const { search, category, city } = req.query;
  const query = { date: { $gte: new Date() } };
  if (category && category !== 'All') query.category = category;
  if (city) query.city = city;
  if (search && search.trim()) {
    const rx = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ title: rx }, { venue: rx }];
  }
  const events = await Event.find(query).sort({ date: 1 }).lean();
  res.json(events.map(withSeatsLeft));
});

// GET /api/events/cities
exports.getCities = asyncHandler(async (req, res) => {
  const cities = await Event.distinct('city', { date: { $gte: new Date() } });
  res.json(cities.sort());
});

// GET /api/events/:id  (includes bookedSeats for the seat map)
exports.getEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).lean();
  if (!event) return res.status(404).json({ message: 'Event not found' });
  res.json({ ...event, seatsLeft: event.totalSeats - event.bookedSeats.length });
});

// POST /api/events  (admin)
exports.createEvent = asyncHandler(async (req, res) => {
  const error = validateEvent(req.body);
  if (error) return res.status(400).json({ message: error });
  const event = await Event.create({ ...req.body, bookedSeats: [], createdBy: req.user._id });
  res.status(201).json(event);
});

// PUT /api/events/:id  (admin)
exports.updateEvent = asyncHandler(async (req, res) => {
  const error = validateEvent(req.body);
  if (error) return res.status(400).json({ message: error });

  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });

  const newTotal = Number(req.body.totalSeats);
  if (event.bookedSeats.some((s) => !isValidSeat(s, newTotal))) {
    return res.status(400).json({ message: 'Cannot reduce seats below already booked seats' });
  }

  const { title, description, category, city, venue, date, image, price } = req.body;
  Object.assign(event, { title, description, category, city, venue, date, image, price, totalSeats: newTotal });
  await event.save();
  res.json(event);
});

// DELETE /api/events/:id  (admin) - also removes its bookings
exports.deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  await Booking.deleteMany({ event: event._id });
  await event.deleteOne();
  res.json({ message: 'Event deleted' });
});
