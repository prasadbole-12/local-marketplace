const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { Coupon } = require('../models');

const getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  ApiResponse.success(res, 200, 'Coupons fetched', coupons);
});

const createCoupon = asyncHandler(async (req, res) => {
  const exists = await Coupon.findOne({ code: req.body.code?.toUpperCase() });
  if (exists) throw new ApiError(409, 'Coupon code already exists');
  const coupon = await Coupon.create(req.body);
  ApiResponse.success(res, 201, 'Coupon created', coupon);
});

const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  await Coupon.deleteOne({ _id: coupon._id });
  ApiResponse.success(res, 200, 'Coupon deleted');
});

module.exports = { getCoupons, createCoupon, deleteCoupon };
