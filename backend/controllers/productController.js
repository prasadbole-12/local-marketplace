const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { Product, Category, ProductJourney, Review } = require('../models');
const { generateProductQRCode } = require('../utils/qrcode');
const { persistFiles } = require('../services/uploadService');

// @desc List/search/filter products (public)
// @route GET /api/products
const getProducts = asyncHandler(async (req, res) => {
  const {
    keyword,
    category,
    seller,
    minPrice,
    maxPrice,
    rating,
    location,
    sort,
    page = 1,
    limit = 12,
  } = req.query;

  const query = { isActive: true };

  if (keyword) query.$text = { $search: keyword };
  if (category) query.category = category;
  if (seller) query.seller = seller;
  if (location) query.location = { $regex: location, $options: 'i' };
  if (rating) query.rating = { $gte: Number(rating) };
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { price: 1 };
  if (sort === 'price_desc') sortOption = { price: -1 };
  if (sort === 'rating') sortOption = { rating: -1 };
  if (sort === 'popularity') sortOption = { numSold: -1 };
  if (sort === 'newest') sortOption = { createdAt: -1 };

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate('category', 'name slug')
      .populate('seller', 'name businessName')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(query),
  ]);

  ApiResponse.success(res, 200, 'Products fetched', products, {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum),
  });
});

// @desc Get single product by id or slug
// @route GET /api/products/:id
const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = id.match(/^[0-9a-fA-F]{24}$/) ? { _id: id } : { slug: id };

  const product = await Product.findOne(query)
    .populate('category', 'name slug')
    .populate('seller', 'name businessName businessLogo businessDescription');

  if (!product) throw new ApiError(404, 'Product not found');

  product.views += 1;
  await product.save();

  ApiResponse.success(res, 200, 'Product fetched', product);
});

// @desc Create product (seller)
// @route POST /api/products
const createProduct = asyncHandler(async (req, res) => {
  const { name, description, category, price, discountPrice, stock, unit, tags, location } = req.body;

  const categoryDoc = await Category.findById(category);
  if (!categoryDoc) throw new ApiError(400, 'Invalid category');

  let images = [];
  if (req.files && req.files.length > 0) {
    const uploaded = await persistFiles(req.files, req);
    images = uploaded.filter((f) => f.type === 'image').map((f) => f.url);
  }

  const product = await Product.create({
    name,
    description,
    category,
    seller: req.user._id,
    price,
    discountPrice: discountPrice || 0,
    stock,
    unit: unit || 'piece',
    tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim())) : [],
    location,
    images,
  });

  const { dataUrl, journeyUrl } = await generateProductQRCode(product._id.toString());
  product.qrCode = dataUrl;
  product.journeyUrl = journeyUrl;
  await product.save();

  // Auto-create an empty journey shell the seller can fill in
  await ProductJourney.create({
    product: product._id,
    seller: req.user._id,
    steps: [],
  });

  ApiResponse.success(res, 201, 'Product created successfully', product);
});

// @desc Update product (seller who owns it, or admin)
// @route PUT /api/products/:id
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not allowed to edit this product');
  }

  const fields = ['name', 'description', 'category', 'price', 'discountPrice', 'stock', 'unit', 'location', 'isActive'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) product[f] = req.body[f];
  });

  if (req.body.tags) {
    product.tags = Array.isArray(req.body.tags) ? req.body.tags : req.body.tags.split(',').map((t) => t.trim());
  }

  if (req.files && req.files.length > 0) {
    const uploaded = await persistFiles(req.files, req);
    const newImages = uploaded.filter((f) => f.type === 'image').map((f) => f.url);
    product.images = [...product.images, ...newImages];
  }

  await product.save();
  ApiResponse.success(res, 200, 'Product updated successfully', product);
});

// @desc Delete product
// @route DELETE /api/products/:id
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not allowed to delete this product');
  }

  await Promise.all([
    Product.deleteOne({ _id: product._id }),
    ProductJourney.deleteOne({ product: product._id }),
    Review.deleteMany({ product: product._id }),
  ]);

  ApiResponse.success(res, 200, 'Product deleted successfully');
});

// @desc Upload product videos
// @route POST /api/products/:id/videos
const uploadProductVideo = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not allowed to edit this product');
  }
  if (!req.files || req.files.length === 0) throw new ApiError(400, 'No video files uploaded');

  const uploaded = await persistFiles(req.files, req);
  const videoType = req.body.type || 'other';

  uploaded
    .filter((f) => f.type === 'video')
    .forEach((f) => product.videos.push({ url: f.url, title: req.body.title || product.name, type: videoType }));

  await product.save();
  ApiResponse.success(res, 200, 'Video(s) uploaded successfully', product);
});

// @desc Get related products
// @route GET /api/products/:id/related
const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  })
    .limit(8)
    .populate('category', 'name');

  ApiResponse.success(res, 200, 'Related products fetched', related);
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductVideo,
  getRelatedProducts,
};
