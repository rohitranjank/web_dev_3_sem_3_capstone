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
      { title: 'Avengers: Secret Wars', category: 'Movie', city: 'Delhi', venue: 'PVR Select City Walk', date: at(12, 18), price: 400, totalSeats: 100, image: img('avengers-secret-wars'), description: 'Earths mightiest heroes unite for an epic battle to save the multiverse.' },
      { title: 'Spider-Man: Beyond the Spider-Verse', category: 'Movie', city: 'Mumbai', venue: 'INOX R-City Mall', date: at(15, 19), price: 350, totalSeats: 90, image: img('spiderman-spiderverse'), description: 'Join Miles Morales on another thrilling adventure across the multiverse.' },
      { title: 'The Batman: Dark Knight Returns', category: 'Movie', city: 'Bengaluru', venue: 'PVR Orion Mall', date: at(18, 20), price: 300, totalSeats: 80, image: img('batman-dark-knight'), description: 'Gotham needs its protector as a new threat emerges in the city.' },
      { title: 'Jurassic World: Rebirth', category: 'Movie', city: 'Delhi', venue: 'Cinepolis Pacific Mall', date: at(20, 17), price: 350, totalSeats: 100, image: img('jurassic-world'), description: 'Experience a thrilling adventure in a world ruled by dinosaurs.' },
      { title: 'The Fantastic Four', category: 'Movie', city: 'Mumbai', venue: 'PVR Phoenix Mall', date: at(22, 19), price: 400, totalSeats: 120, image: img('fantastic-four'), description: 'Four extraordinary heroes come together to protect their world.' },
      { title: 'Interstellar: Re-Release', category: 'Movie', city: 'Bengaluru', venue: 'INOX Garuda Mall', date: at(25, 18), price: 250, totalSeats: 75, image: img('interstellar-rerelease'), description: 'Experience an unforgettable journey through space and time.' }
    ].map((e) => ({ ...e, createdBy: admin._id })));
    console.log('Sample events added');
  }

  await mongoose.disconnect();
  console.log('Seeding complete');
})();
