// Seed admin account and movie events

require('dns').setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./models/User');
const Event = require('./models/Event');

const day = 24 * 60 * 60 * 1000;

const at = (days, hour) => {
  const d = new Date(Date.now() + days * day);
  d.setHours(hour, 0, 0, 0);
  return d;
};

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // Create admin account if it does not exist
    let admin = await User.findOne({
      email: 'admin@bookmyshow.com'
    });

    if (!admin) {
      admin = await User.create({
        name: 'Admin',
        email: 'admin@bookmyshow.com',
        password: 'Admin@123',
        role: 'admin'
      });

      console.log('Admin account created');
    }

    // Delete old events
    await Event.deleteMany({});
    console.log('Old events deleted');

    // Add new movie events
    await Event.insertMany([

      {
        title: 'Avengers: Endgame',
        category: 'Movie',
        city: 'Delhi',
        venue: 'PVR Select City Walk',
        date: at(3, 19),
        price: 400,
        totalSeats: 100,
        image: 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg',
        description: 'The Avengers assemble for their final battle to restore the universe.'
      },

      {
        title: 'Spider-Man: Across the Spider-Verse',
        category: 'Movie',
        city: 'Mumbai',
        venue: 'INOX R-City Mall',
        date: at(5, 18),
        price: 350,
        totalSeats: 90,
        image: 'https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5XjAskW.jpg',
        description: 'Miles Morales travels across the multiverse and meets different Spider-Man versions.'
      },

      {
        title: 'The Batman',
        category: 'Movie',
        city: 'Bengaluru',
        venue: 'PVR Orion Mall',
        date: at(7, 20),
        price: 300,
        totalSeats: 80,
        image: 'https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r9T25onhq.jpg',
        description: 'Batman investigates corruption and faces a mysterious criminal in Gotham City.'
      },

      {
        title: 'Jurassic World',
        category: 'Movie',
        city: 'Delhi',
        venue: 'Cinepolis Pacific Mall',
        date: at(9, 17),
        price: 350,
        totalSeats: 100,
        image: 'https://image.tmdb.org/t/p/w500/kAVRgw7GgK1CfYEJq8ME6EvRIgU.jpg',
        description: 'Experience an exciting dinosaur adventure at Jurassic World.'
      },

      {
        title: 'Interstellar',
        category: 'Movie',
        city: 'Mumbai',
        venue: 'PVR Phoenix Mall',
        date: at(11, 19),
        price: 400,
        totalSeats: 120,
        image: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6M.jpg',
        description: 'A team of explorers travels beyond this galaxy to discover a future for humanity.'
      },

      {
        title: 'Inception',
        category: 'Movie',
        city: 'Bengaluru',
        venue: 'INOX Garuda Mall',
        date: at(13, 18),
        price: 250,
        totalSeats: 75,
        image: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
        description: 'A skilled thief enters peoples dreams to perform an impossible mission.'
      }

    ].map((event) => ({
      ...event,
      createdBy: admin._id
    })));

    console.log('6 movie events added successfully');

    await mongoose.disconnect();

    console.log('Seeding complete');

  } catch (error) {
    console.error('Seeding failed:', error);

    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    process.exit(1);
  }
})();