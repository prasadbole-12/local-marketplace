const express = require('express');
const router = express.Router();
const { getCoupons, createCoupon, deleteCoupon } = require('../controllers/couponController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getCoupons);
router.post('/', protect, authorize('admin'), createCoupon);
router.delete('/:id', protect, authorize('admin'), deleteCoupon);

module.exports = router;
