const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    category: {
      type: String,
      required: true,
      enum: ['Movie', 'Concert', 'Sports', 'Comedy', 'Theatre', 'Workshop'],
    },
    city: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    image: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    totalSeats: { type: Number, required: true, min: 10, max: 250 },
    bookedSeats: { type: [String], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
