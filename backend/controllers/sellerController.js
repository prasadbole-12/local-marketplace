const asyncHandler = require('../middleware/asyncHandler');
const ApiResponse = require('../utils/apiResponse');
const { Product, Order, Review } = require('../models');

// @desc Seller dashboard overview stats
// @route GET /api/seller/dashboard
const getDashboardStats = asyncHandler(async (req, res) => {
  const sellerId = req.user._id;

  const [productCount, orders, lowStockProducts, reviewCount] = await Promise.all([
    Product.countDocuments({ seller: sellerId }),
    Order.find({ 'items.seller': sellerId }),
    Product.find({ seller: sellerId, stock: { $lte: 5 }, isActive: true }).select('name stock images'),
    Review.countDocuments({ product: { $in: await Product.find({ seller: sellerId }).distinct('_id') } }),
  ]);

  let totalRevenue = 0;
  let totalOrders = 0;
  const monthlySales = {};
  const productSales = {};

  orders.forEach((order) => {
    const sellerItems = order.items.filter((i) => i.seller.toString() === sellerId.toString());
    if (sellerItems.length === 0) return;
    if (order.orderStatus === 'Cancelled') return;

    totalOrders += 1;
    const month = new Date(order.createdAt).toLocaleString('en-US', { month: 'short', year: '2-digit' });
    sellerItems.forEach((item) => {
      const lineTotal = item.price * item.quantity;
      totalRevenue += lineTotal;
      monthlySales[month] = (monthlySales[month] || 0) + lineTotal;
      productSales[item.name] = (productSales[item.name] || 0) + item.quantity;
    });
  });

  const monthlySalesChart = Object.entries(monthlySales).map(([month, total]) => ({ month, total }));
  const topProducts = Object.entries(productSales)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, unitsSold]) => ({ name, unitsSold }));

  ApiResponse.success(res, 200, 'Dashboard stats fetched', {
    productCount,
    totalOrders,
    totalRevenue,
    reviewCount,
    lowStockProducts,
    monthlySalesChart,
    topProducts,
  });
});

// @desc Seller's own products
// @route GET /api/seller/products
const getMyProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ seller: req.user._id })
    .populate('category', 'name')
    .sort({ createdAt: -1 });
  ApiResponse.success(res, 200, 'Products fetched', products);
});

// @desc Customers who have ordered seller's products
// @route GET /api/seller/customers
const getMyCustomers = asyncHandler(async (req, res) => {
  const orders = await Order.find({ 'items.seller': req.user._id }).populate('user', 'name email phone');

  const customersMap = new Map();
  orders.forEach((order) => {
    if (!order.user) return;
    const id = order.user._id.toString();
    if (!customersMap.has(id)) {
      customersMap.set(id, { ...order.user.toObject(), totalOrders: 0, totalSpent: 0 });
    }
    const c = customersMap.get(id);
    c.totalOrders += 1;
    c.totalSpent += order.items
      .filter((i) => i.seller.toString() === req.user._id.toString())
      .reduce((s, i) => s + i.price * i.quantity, 0);
  });

  ApiResponse.success(res, 200, 'Customers fetched', Array.from(customersMap.values()));
});

module.exports = { getDashboardStats, getMyProducts, getMyCustomers };
