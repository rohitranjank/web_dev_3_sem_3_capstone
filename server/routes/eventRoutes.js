const router = require('express').Router();
const c = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', c.getEvents);
router.get('/cities', c.getCities);
router.get('/:id', c.getEvent);
router.post('/', protect, authorize('admin'), c.createEvent);
router.put('/:id', protect, authorize('admin'), c.updateEvent);
router.delete('/:id', protect, authorize('admin'), c.deleteEvent);

module.exports = router;
