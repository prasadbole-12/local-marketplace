const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { Cart, Product, Coupon } = require('../models');

const computeTotals = async (cart) => {
  await cart.populate('items.product');
  let itemsPrice = 0;
  const items = cart.items
    .filter((i) => i.product) // skip deleted products
    .map((i) => {
      const price = i.product.discountPrice > 0 ? i.product.discountPrice : i.product.price;
      itemsPrice += price * i.quantity;
      return i;
    });

  let discount = 0;
  if (cart.coupon) {
    const coupon = await Coupon.findById(cart.coupon);
    if (coupon && coupon.isActive && coupon.expiresAt > Date.now() && itemsPrice >= coupon.minOrderValue) {
      discount =
        coupon.discountType === 'percentage' ? (itemsPrice * coupon.discountValue) / 100 : coupon.discountValue;
      if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
    }
  }

  const shippingPrice = itemsPrice > 0 && itemsPrice < 500 ? 49 : 0;
  const taxPrice = Math.round(itemsPrice * 0.05 * 100) / 100;
  const totalPrice = Math.max(0, itemsPrice + shippingPrice + taxPrice - discount);

  return { items, itemsPrice, shippingPrice, taxPrice, discount, totalPrice };
};

const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });
  const totals = await computeTotals(cart);
  ApiResponse.success(res, 200, 'Cart fetched', { cart, ...totals });
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (product.stock < quantity) throw new ApiError(400, 'Not enough stock available');

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  const existing = cart.items.find((i) => i.product.toString() === productId);
  if (existing) {
    existing.quantity += Number(quantity);
  } else {
    cart.items.push({ product: productId, quantity: Number(quantity) });
  }

  await cart.save();
  const totals = await computeTotals(cart);
  ApiResponse.success(res, 200, 'Item added to cart', { cart, ...totals });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  const item = cart.items.find((i) => i.product.toString() === req.params.productId);
  if (!item) throw new ApiError(404, 'Item not found in cart');

  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  const totals = await computeTotals(cart);
  ApiResponse.success(res, 200, 'Cart updated', { cart, ...totals });
});

const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');
  cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
  await cart.save();
  const totals = await computeTotals(cart);
  ApiResponse.success(res, 200, 'Item removed from cart', { cart, ...totals });
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    cart.coupon = null;
    await cart.save();
  }
  ApiResponse.success(res, 200, 'Cart cleared');
});

const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.body;
  const coupon = await Coupon.findOne({ code: code?.toUpperCase(), isActive: true });
  if (!coupon || coupon.expiresAt < Date.now()) throw new ApiError(400, 'Invalid or expired coupon');

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, 'Cart not found');

  cart.coupon = coupon._id;
  await cart.save();
  const totals = await computeTotals(cart);
  ApiResponse.success(res, 200, 'Coupon applied', { cart, ...totals });
});

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart, applyCoupon };
