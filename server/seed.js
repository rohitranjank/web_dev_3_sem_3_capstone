// Creates the admin account and a few demo events.  Run: npm run seed
require('dns').setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const User = require('./models/User');
const Event = require('./models/Event');

const day = 24 * 60 * 60 * 1000;
const at = (days, hour) => { const d = new Date(Date.now() + days * day); d.setHours(hour, 0, 0, 0); return d; };

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  let admin = await User.findOne({ email: 'admin@bookmyshow.com' });
  if (!admin) {
    admin = await User.create({ name: 'Admin', email: 'admin@bookmyshow.com', password: 'Admin@123', role: 'admin' });
    console.log('Admin created -> admin@bookmyshow.com / Admin@123');
  }

  if ((await Event.countDocuments()) === 0) {
    const img = (s) => `https://picsum.photos/seed/${s}/800/500`;
    await Event.insertMany([
      { title: 'Galaxy Wars: Final Chapter', category: 'Movie', city: 'Delhi', venue: 'PVR Select City Walk', date: at(3, 19), price: 350, totalSeats: 60, image: img('galaxy'), description: 'The epic space saga reaches its thrilling conclusion on the big screen.' },
      { title: 'Arijit Live in Concert', category: 'Concert', city: 'Mumbai', venue: 'Jio World Garden', date: at(10, 20), price: 1800, totalSeats: 120, image: img('concert'), description: 'An unforgettable night of chart-topping hits performed live.' },
      { title: 'India vs Australia T20', category: 'Sports', city: 'Bengaluru', venue: 'M. Chinnaswamy Stadium', date: at(14, 19), price: 1200, totalSeats: 200, image: img('cricket'), description: 'Watch the high-voltage T20 clash live from the stands.' },
      { title: 'Stand-up Night with Zakir', category: 'Comedy', city: 'Delhi', venue: 'Siri Fort Auditorium', date: at(6, 20), price: 799, totalSeats: 80, image: img('standup'), description: 'A hilarious evening of observational stand-up comedy.' },
      { title: 'The Lion King - Musical', category: 'Theatre', city: 'Mumbai', venue: 'NCPA Jamshed Bhabha Theatre', date: at(8, 18), price: 1500, totalSeats: 100, image: img('theatre'), description: 'A spectacular stage adaptation with live music and vibrant costumes.' },
      { title: 'Full Stack Web Dev Workshop', category: 'Workshop', city: 'Bengaluru', venue: 'Tech Hub Co-working', date: at(5, 10), price: 499, totalSeats: 40, image: img('workshop'), description: 'A hands-on one-day workshop building a MERN application from scratch.' },
    ].map((e) => ({ ...e, createdBy: admin._id })));
    console.log('Sample events added');
  }

  await mongoose.disconnect();
  console.log('Seeding complete');
})();
