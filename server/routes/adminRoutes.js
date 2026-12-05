const router = require('express').Router();
const c = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));
router.get('/stats', c.getStats);
router.get('/events', c.getAllEvents);
router.get('/events/:id/attendees', c.getAttendees);

module.exports = router;
