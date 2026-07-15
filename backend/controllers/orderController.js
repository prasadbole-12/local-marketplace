const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { Cart, Order, Product, Shipment, Notification } = require('../models');

const SHIPMENT_STAGES = ['Processing', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered'];

// @desc Place an order from the current cart (checkout)
// @route POST /api/orders
const placeOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod } = req.body;
  if (!shippingAddress) throw new ApiError(400, 'Shipping address is required');

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) throw new ApiError(400, 'Your cart is empty');

  // Verify stock & build order items
  const orderItems = [];
  let itemsPrice = 0;

  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isActive) throw new ApiError(400, `A product in your cart is no longer available`);
    if (product.stock < item.quantity) throw new ApiError(400, `Insufficient stock for ${product.name}`);

    const price = product.discountPrice > 0 ? product.discountPrice : product.price;
    itemsPrice += price * item.quantity;

    orderItems.push({
      product: product._id,
      seller: product.seller,
      name: product.name,
      image: product.images?.[0] || '',
      price,
      quantity: item.quantity,
    });
  }

  const shippingPrice = itemsPrice > 0 && itemsPrice < 500 ? 49 : 0;
  const taxPrice = Math.round(itemsPrice * 0.05 * 100) / 100;
  const totalPrice = itemsPrice + shippingPrice + taxPrice;

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod: paymentMethod || 'COD',
    paymentStatus: paymentMethod === 'COD' ? 'pending' : 'paid',
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    orderStatus: 'Confirmed',
  });

  // Decrement stock & increment numSold
  await Promise.all(
    orderItems.map((item) =>
      Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, numSold: item.quantity },
      })
    )
  );

  // Create shipment tracking record
  await Shipment.create({
    order: order._id,
    currentStatus: 'Processing',
    estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    steps: SHIPMENT_STAGES.map((stage, idx) => ({
      stage,
      status: idx === 0 ? 'completed' : 'pending',
      timestamp: idx === 0 ? new Date() : undefined,
    })),
  });

  // Clear the cart
  cart.items = [];
  cart.coupon = null;
  await cart.save();

  await Notification.create({
    user: req.user._id,
    title: 'Order Placed',
    message: `Your order #${order._id.toString().slice(-6).toUpperCase()} has been placed successfully.`,
    type: 'order',
    link: `/orders/${order._id}`,
  });

  ApiResponse.success(res, 201, 'Order placed successfully', order);
});

// @desc Get logged-in buyer's orders
// @route GET /api/orders/my
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  ApiResponse.success(res, 200, 'Orders fetched', orders);
});

// @desc Get single order (buyer who owns it, seller of an item, or admin)
// @route GET /api/orders/:id
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw new ApiError(404, 'Order not found');

  const isOwner = order.user._id.toString() === req.user._id.toString();
  const isSeller = order.items.some((i) => i.seller.toString() === req.user._id.toString());
  if (!isOwner && !isSeller && req.user.role !== 'admin') {
    throw new ApiError(403, 'You are not allowed to view this order');
  }

  const shipment = await Shipment.findOne({ order: order._id });
  ApiResponse.success(res, 200, 'Order fetched', { order, shipment });
});

// @desc Get orders containing the seller's products
// @route GET /api/orders/seller
const getSellerOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ 'items.seller': req.user._id }).sort({ createdAt: -1 });
  ApiResponse.success(res, 200, 'Seller orders fetched', orders);
});

// @desc Update order status (seller of item or admin)
// @route PUT /api/orders/:id/status
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, location } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  const isSeller = order.items.some((i) => i.seller.toString() === req.user._id.toString());
  if (!isSeller && req.user.role !== 'admin') throw new ApiError(403, 'Not allowed to update this order');

  if (!Order.schema.path('orderStatus').enumValues.includes(status)) {
    throw new ApiError(400, 'Invalid order status');
  }

  order.orderStatus = status;
  if (status === 'Delivered') order.deliveredAt = new Date();
  await order.save();

  const shipment = await Shipment.findOne({ order: order._id });
  if (shipment) {
    const stageMap = {
      Confirmed: 'Processing',
      Processing: 'Processing',
      Shipped: 'Shipped',
      'Out For Delivery': 'Out For Delivery',
      Delivered: 'Delivered',
    };
    const mappedStage = stageMap[status];
    if (mappedStage) {
      shipment.currentStatus = mappedStage;
      shipment.currentLocation = location || shipment.currentLocation;
      shipment.steps = shipment.steps.map((s) => {
        const idx = SHIPMENT_STAGES.indexOf(s.stage);
        const currentIdx = SHIPMENT_STAGES.indexOf(mappedStage);
        if (idx < currentIdx) return { ...s.toObject(), status: 'completed' };
        if (idx === currentIdx) return { ...s.toObject(), status: 'completed', location, timestamp: new Date() };
        return s;
      });
      await shipment.save();
    }
  }

  await Notification.create({
    user: order.user,
    title: 'Order Update',
    message: `Your order #${order._id.toString().slice(-6).toUpperCase()} is now "${status}".`,
    type: 'order',
    link: `/orders/${order._id}`,
  });

  ApiResponse.success(res, 200, 'Order status updated', order);
});

// @desc Cancel order (buyer)
// @route PUT /api/orders/:id/cancel
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.user.toString() !== req.user._id.toString()) throw new ApiError(403, 'Not allowed');
  if (['Shipped', 'Out For Delivery', 'Delivered'].includes(order.orderStatus)) {
    throw new ApiError(400, 'Order cannot be cancelled at this stage');
  }

  order.orderStatus = 'Cancelled';
  order.cancelReason = req.body.reason || 'Cancelled by buyer';
  await order.save();

  await Promise.all(
    order.items.map((item) => Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } }))
  );

  ApiResponse.success(res, 200, 'Order cancelled', order);
});

// @desc Get live tracking info for an order
// @route GET /api/orders/:id/tracking
const trackOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');

  const isOwner = order.user.toString() === req.user._id.toString();
  const isSeller = order.items.some((i) => i.seller.toString() === req.user._id.toString());
  if (!isOwner && !isSeller && req.user.role !== 'admin') throw new ApiError(403, 'Not allowed');

  const shipment = await Shipment.findOne({ order: order._id });
  ApiResponse.success(res, 200, 'Tracking info fetched', { orderStatus: order.orderStatus, shipment });
});

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  getSellerOrders,
  updateOrderStatus,
  cancelOrder,
  trackOrder,
};
