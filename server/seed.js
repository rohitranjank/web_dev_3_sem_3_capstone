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
      console.log('Admin created');
    }

    // Delete old events
    await Event.deleteMany({});
    console.log('Old events deleted');

    const img = (s) => `https://picsum.photos/seed/${s}/800/500`;

    // Add new movie events
    await Event.insertMany([
      {
        title: 'Avengers: Secret Wars',
        category: 'Movie',
        city: 'Delhi',
        venue: 'PVR Select City Walk',
        date: at(3, 19),
        price: 400,
        totalSeats: 100,
        image: img('avengers'),
        description: 'Earths mightiest heroes unite for an epic battle to save the multiverse.'
      },
      {
        title: 'Spider-Man: Across the Spider-Verse',
        category: 'Movie',
        city: 'Mumbai',
        venue: 'INOX R-City Mall',
        date: at(5, 18),
        price: 350,
        totalSeats: 90,
        image: img('spiderman'),
        description: 'Join Miles Morales on an exciting adventure across the multiverse.'
      },
      {
        title: 'The Batman',
        category: 'Movie',
        city: 'Bengaluru',
        venue: 'PVR Orion Mall',
        date: at(7, 20),
        price: 300,
        totalSeats: 80,
        image: img('batman'),
        description: 'Batman faces dangerous criminals while protecting Gotham City.'
      },
      {
        title: 'Jurassic World',
        category: 'Movie',
        city: 'Delhi',
        venue: 'Cinepolis Pacific Mall',
        date: at(9, 17),
        price: 350,
        totalSeats: 100,
        image: img('jurassic'),
        description: 'Experience an exciting adventure in a world filled with dinosaurs.'
      },
      {
        title: 'Fantastic Four',
        category: 'Movie',
        city: 'Mumbai',
        venue: 'PVR Phoenix Mall',
        date: at(11, 19),
        price: 400,
        totalSeats: 120,
        image: img('fantastic'),
        description: 'Four extraordinary heroes come together to protect their world.'
      },
      {
        title: 'Interstellar',
        category: 'Movie',
        city: 'Bengaluru',
        venue: 'INOX Garuda Mall',
        date: at(13, 18),
        price: 250,
        totalSeats: 75,
        image: img('interstellar'),
        description: 'Experience an unforgettable journey through space and time.'
      }
    ].map((e) => ({
      ...e,
      createdBy: admin._id
    })));

    console.log('6 new movie events added');

    await mongoose.disconnect();
    console.log('Seeding complete');

  } catch (error) {
    console.error('Seeding failed:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
})();