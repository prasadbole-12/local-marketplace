const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { Review, Product } = require('../models');
const { persistFiles } = require('../services/uploadService');

const recalcProductRating = async (productId) => {
  const reviews = await Review.find({ product: productId });
  const numReviews = reviews.length;
  const rating = numReviews ? reviews.reduce((sum, r) => sum + r.rating, 0) / numReviews : 0;
  await Product.findByIdAndUpdate(productId, { rating: rating.toFixed(1), numReviews });
};

const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });
  ApiResponse.success(res, 200, 'Reviews fetched', reviews);
});

const createReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');

  const existing = await Review.findOne({ product: productId, user: req.user._id });
  if (existing) throw new ApiError(409, 'You have already reviewed this product');

  let images = [];
  if (req.files && req.files.length > 0) {
    const uploaded = await persistFiles(req.files, req);
    images = uploaded.filter((f) => f.type === 'image').map((f) => f.url);
  }

  const review = await Review.create({
    product: productId,
    user: req.user._id,
    name: req.user.name,
    rating,
    comment,
    images,
  });

  await recalcProductRating(productId);
  ApiResponse.success(res, 201, 'Review submitted', review);
});

const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not allowed');
  }
  const productId = review.product;
  await Review.deleteOne({ _id: review._id });
  await recalcProductRating(productId);
  ApiResponse.success(res, 200, 'Review deleted');
});

const likeReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  const idx = review.likes.findIndex((id) => id.toString() === req.user._id.toString());
  if (idx > -1) review.likes.splice(idx, 1);
  else review.likes.push(req.user._id);
  await review.save();
  ApiResponse.success(res, 200, 'Review like toggled', { likes: review.likes.length });
});

const replyToReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  review.replies.push({ user: req.user._id, name: req.user.name, comment: req.body.comment });
  await review.save();
  ApiResponse.success(res, 201, 'Reply added', review);
});

module.exports = { getProductReviews, createReview, deleteReview, likeReview, replyToReview };
