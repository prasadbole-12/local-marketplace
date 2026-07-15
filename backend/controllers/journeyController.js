const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { ProductJourney, Product } = require('../models');
const { persistFiles } = require('../services/uploadService');

// @desc Get the journey for a product (public - this is what the QR code opens)
// @route GET /api/journey/:productId
const getJourney = asyncHandler(async (req, res) => {
  const journey = await ProductJourney.findOne({ product: req.params.productId })
    .populate('product', 'name images price seller')
    .populate('seller', 'name businessName businessLogo');

  if (!journey) throw new ApiError(404, 'No journey found for this product');

  ApiResponse.success(res, 200, 'Product journey fetched', journey);
});

// @desc Add a journey step (seller who owns the product)
// @route POST /api/journey/:productId/steps
const addJourneyStep = asyncHandler(async (req, res) => {
  const { stage, title, description, location, status, order } = req.body;

  const product = await Product.findById(req.params.productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not allowed to edit this product journey');
  }

  let journey = await ProductJourney.findOne({ product: product._id });
  if (!journey) {
    journey = await ProductJourney.create({ product: product._id, seller: product.seller, steps: [] });
  }

  let images = [];
  let video = '';
  if (req.files && req.files.length > 0) {
    const uploaded = await persistFiles(req.files, req);
    images = uploaded.filter((f) => f.type === 'image').map((f) => f.url);
    const videoFile = uploaded.find((f) => f.type === 'video');
    if (videoFile) video = videoFile.url;
  }

  journey.steps.push({
    stage: stage || 'Custom',
    title,
    description,
    location,
    images,
    video,
    status: status || 'completed',
    order: order ?? journey.steps.length,
  });
  journey.currentStage = stage || journey.currentStage;

  await journey.save();
  ApiResponse.success(res, 201, 'Journey step added', journey);
});

// @desc Update a journey step
// @route PUT /api/journey/:productId/steps/:stepId
const updateJourneyStep = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not allowed');
  }

  const journey = await ProductJourney.findOne({ product: product._id });
  if (!journey) throw new ApiError(404, 'Journey not found');

  const step = journey.steps.id(req.params.stepId);
  if (!step) throw new ApiError(404, 'Journey step not found');

  ['stage', 'title', 'description', 'location', 'status', 'order'].forEach((f) => {
    if (req.body[f] !== undefined) step[f] = req.body[f];
  });

  await journey.save();
  ApiResponse.success(res, 200, 'Journey step updated', journey);
});

// @desc Delete a journey step
// @route DELETE /api/journey/:productId/steps/:stepId
const deleteJourneyStep = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new ApiError(404, 'Product not found');
  if (req.user.role !== 'admin' && product.seller.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not allowed');
  }

  const journey = await ProductJourney.findOne({ product: product._id });
  if (!journey) throw new ApiError(404, 'Journey not found');

  journey.steps.pull({ _id: req.params.stepId });
  await journey.save();
  ApiResponse.success(res, 200, 'Journey step deleted', journey);
});

module.exports = { getJourney, addJourneyStep, updateJourneyStep, deleteJourneyStep };
