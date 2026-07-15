const express = require('express');
const router = express.Router();
const { getWishlist, toggleWishlist } = require('../controllers/wishlistController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('buyer'));

router.get('/', getWishlist);
router.post('/:productId/toggle', toggleWishlist);

module.exports = router;
