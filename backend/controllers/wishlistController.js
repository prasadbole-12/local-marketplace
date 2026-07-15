const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { User, Product } = require('../models');

const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    populate: { path: 'category', select: 'name' },
  });
  ApiResponse.success(res, 200, 'Wishlist fetched', user.wishlist);
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, 'Product not found');

  const user = await User.findById(req.user._id);
  const idx = user.wishlist.findIndex((p) => p.toString() === productId);

  let added;
  if (idx > -1) {
    user.wishlist.splice(idx, 1);
    added = false;
  } else {
    user.wishlist.push(productId);
    added = true;
  }

  await user.save();
  ApiResponse.success(res, 200, added ? 'Added to wishlist' : 'Removed from wishlist', { added });
});

module.exports = { getWishlist, toggleWishlist };
