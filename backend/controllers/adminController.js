const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { User, Product, Order, Category, Review } = require('../models');

// @desc Platform-wide dashboard stats
// @route GET /api/admin/dashboard
const getPlatformStats = asyncHandler(async (req, res) => {
  const [buyerCount, sellerCount, pendingSellers, productCount, categoryCount, orders] = await Promise.all([
    User.countDocuments({ role: 'buyer' }),
    User.countDocuments({ role: 'seller' }),
    User.countDocuments({ role: 'seller', isApproved: false }),
    Product.countDocuments(),
    Category.countDocuments(),
    Order.find(),
  ]);

  let platformRevenue = 0;
  const monthlyRevenue = {};
  orders.forEach((order) => {
    if (order.orderStatus === 'Cancelled') return;
    platformRevenue += order.totalPrice;
    const month = new Date(order.createdAt).toLocaleString('en-US', { month: 'short', year: '2-digit' });
    monthlyRevenue[month] = (monthlyRevenue[month] || 0) + order.totalPrice;
  });

  ApiResponse.success(res, 200, 'Platform stats fetched', {
    buyerCount,
    sellerCount,
    pendingSellers,
    productCount,
    categoryCount,
    totalOrders: orders.length,
    platformRevenue,
    monthlyRevenueChart: Object.entries(monthlyRevenue).map(([month, total]) => ({ month, total })),
  });
});

// @desc List all sellers (with approval/blocked status)
// @route GET /api/admin/sellers
const getSellers = asyncHandler(async (req, res) => {
  const sellers = await User.find({ role: 'seller' }).sort({ createdAt: -1 });
  ApiResponse.success(res, 200, 'Sellers fetched', sellers);
});

// @desc List all buyers
// @route GET /api/admin/buyers
const getBuyers = asyncHandler(async (req, res) => {
  const buyers = await User.find({ role: 'buyer' }).sort({ createdAt: -1 });
  ApiResponse.success(res, 200, 'Buyers fetched', buyers);
});

// @desc Approve a seller account
// @route PUT /api/admin/sellers/:id/approve
const approveSeller = asyncHandler(async (req, res) => {
  const seller = await User.findOne({ _id: req.params.id, role: 'seller' });
  if (!seller) throw new ApiError(404, 'Seller not found');
  seller.isApproved = true;
  await seller.save();
  ApiResponse.success(res, 200, 'Seller approved', seller.toSafeObject());
});

// @desc Block / unblock a user
// @route PUT /api/admin/users/:id/block
const toggleBlockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') throw new ApiError(400, 'Cannot block an admin account');
  user.isBlocked = !user.isBlocked;
  await user.save();
  ApiResponse.success(res, 200, user.isBlocked ? 'User blocked' : 'User unblocked', user.toSafeObject());
});

// @desc Get all products (admin moderation view)
// @route GET /api/admin/products
const getAllProducts = asyncHandler(async (req, res) => {
  const products = await Product.find()
    .populate('category', 'name')
    .populate('seller', 'name businessName')
    .sort({ createdAt: -1 });
  ApiResponse.success(res, 200, 'Products fetched', products);
});

// @desc Get all orders (admin)
// @route GET /api/admin/orders
const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  ApiResponse.success(res, 200, 'Orders fetched', orders);
});

// @desc Get all reviews / videos for moderation
// @route GET /api/admin/reviews
const getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find().populate('user', 'name').populate('product', 'name').sort({ createdAt: -1 });
  ApiResponse.success(res, 200, 'Reviews fetched', reviews);
});

module.exports = {
  getPlatformStats,
  getSellers,
  getBuyers,
  approveSeller,
  toggleBlockUser,
  getAllProducts,
  getAllOrders,
  getAllReviews,
};
