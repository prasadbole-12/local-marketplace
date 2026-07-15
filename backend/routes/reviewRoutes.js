const express = require('express');
const router = express.Router();
const {
  getProductReviews,
  createReview,
  deleteReview,
  likeReview,
  replyToReview,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/product/:productId', getProductReviews);
router.post('/product/:productId', protect, authorize('buyer'), upload.array('images', 4), createReview);
router.delete('/:id', protect, deleteReview);
router.post('/:id/like', protect, likeReview);
router.post('/:id/reply', protect, replyToReview);

module.exports = router;
