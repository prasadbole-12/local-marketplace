const express = require('express');
const router = express.Router();
const {
  placeOrder,
  getMyOrders,
  getOrderById,
  getSellerOrders,
  updateOrderStatus,
  cancelOrder,
  trackOrder,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('buyer'), placeOrder);
router.get('/my', protect, authorize('buyer'), getMyOrders);
router.get('/seller', protect, authorize('seller'), getSellerOrders);
router.get('/:id', protect, getOrderById);
router.get('/:id/tracking', protect, trackOrder);
router.put('/:id/status', protect, authorize('seller', 'admin'), updateOrderStatus);
router.put('/:id/cancel', protect, authorize('buyer'), cancelOrder);

module.exports = router;
