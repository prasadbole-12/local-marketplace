const express = require('express');
const router = express.Router();
const {
  getPlatformStats,
  getSellers,
  getBuyers,
  approveSeller,
  toggleBlockUser,
  getAllProducts,
  getAllOrders,
  getAllReviews,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/dashboard', getPlatformStats);
router.get('/sellers', getSellers);
router.get('/buyers', getBuyers);
router.put('/sellers/:id/approve', approveSeller);
router.put('/users/:id/block', toggleBlockUser);
router.get('/products', getAllProducts);
router.get('/orders', getAllOrders);
router.get('/reviews', getAllReviews);

module.exports = router;
