const router = require('express').Router();
const c = require('../controllers/walletController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('user'));
router.get('/', c.getWallet);
router.post('/add', c.addMoney);

module.exports = router;
