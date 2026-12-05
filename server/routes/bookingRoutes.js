const router = require('express').Router();
const c = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('user'));
router.post('/', c.createBooking);
router.get('/my', c.getMyBookings);
router.put('/:id/cancel', c.cancelBooking);

module.exports = router;
