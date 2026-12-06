// BookMyShow - Seed Admin and Demo Events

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
    // Connect MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');

    // Create Admin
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

    // Add 12 Demo Events
    const events = [

      // ================= MOVIES =================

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
        description: 'Miles Morales travels across the multiverse on an exciting adventure.'
      },

      // ================= CONCERTS =================

      {
        title: 'Arijit Singh Live Concert',
        category: 'Concert',
        city: 'Mumbai',
        venue: 'Jio World Garden',
        date: at(7, 20),
        price: 1800,
        totalSeats: 190,
        image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800',
        description: 'Enjoy an unforgettable musical evening with live performances.'
      },

      {
        title: 'Rock Music Festival',
        category: 'Concert',
        city: 'Delhi',
        venue: 'Jawaharlal Nehru Stadium',
        date: at(10, 19),
        price: 1200,
        totalSeats: 250,
        image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800',
        description: 'Experience an energetic night of live rock music and entertainment.'
      },

      // ================= SPORTS =================

      {
        title: 'India vs Australia T20',
        category: 'Sports',
        city: 'Bengaluru',
        venue: 'M. Chinnaswamy Stadium',
        date: at(12, 19),
        price: 1200,
        totalSeats: 200,
        image: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800',
        description: 'Enjoy an exciting cricket match between two international teams.'
      },

      {
        title: 'Football Championship',
        category: 'Sports',
        city: 'Delhi',
        venue: 'Jawaharlal Nehru Stadium',
        date: at(14, 18),
        price: 900,
        totalSeats: 250,
        image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800',
        description: 'Watch an exciting football championship live from the stadium.'
      },

      // ================= COMEDY =================

      {
        title: 'Stand-up Night with Zakir',
        category: 'Comedy',
        city: 'Delhi',
        venue: 'Siri Fort Auditorium',
        date: at(16, 20),
        price: 799,
        totalSeats: 80,
        image: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800',
        description: 'Enjoy a hilarious evening filled with comedy and entertainment.'
      },

      {
        title: 'Comedy Night Special',
        category: 'Comedy',
        city: 'Mumbai',
        venue: 'The Comedy Club',
        date: at(18, 19),
        price: 599,
        totalSeats: 100,
        image: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=800',
        description: 'A fun-filled comedy night featuring entertaining stand-up performances.'
      },

      // ================= THEATRE =================

      {
        title: 'The Lion King Musical',
        category: 'Theatre',
        city: 'Mumbai',
        venue: 'NCPA Jamshed Bhabha Theatre',
        date: at(20, 18),
        price: 1500,
        totalSeats: 100,
        image: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800',
        description: 'Experience a spectacular musical theatre performance.'
      },

      {
        title: 'The Grand Stage Play',
        category: 'Theatre',
        city: 'Delhi',
        venue: 'Kamani Auditorium',
        date: at(22, 19),
        price: 1000,
        totalSeats: 90,
        image: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=800',
        description: 'Enjoy an engaging stage drama with talented performers.'
      },

      // ================= WORKSHOPS =================

      {
        title: 'Full Stack Web Dev Workshop',
        category: 'Workshop',
        city: 'Bengaluru',
        venue: 'Tech Hub Co-working',
        date: at(24, 10),
        price: 499,
        totalSeats: 40,
        image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
        description: 'Learn to build modern full-stack web applications using MERN.'
      },

      {
        title: 'AI and Machine Learning Workshop',
        category: 'Workshop',
        city: 'Delhi',
        venue: 'Innovation Technology Centre',
        date: at(26, 11),
        price: 699,
        totalSeats: 50,
        image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800',
        description: 'Explore artificial intelligence and machine learning through practical sessions.'
      }

    ];

    // Attach admin ID to all events
    await Event.insertMany(
      events.map(event => ({
        ...event,
        createdBy: admin._id
      }))
    );

    console.log('12 events added successfully');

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