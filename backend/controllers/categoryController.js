const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { Category, Product } = require('../models');

const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  ApiResponse.success(res, 200, 'Categories fetched', categories);
});

const getCategoryById = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  ApiResponse.success(res, 200, 'Category fetched', category);
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, icon } = req.body;
  const exists = await Category.findOne({ name });
  if (exists) throw new ApiError(409, 'Category already exists');
  const category = await Category.create({ name, description, image, icon });
  ApiResponse.success(res, 201, 'Category created', category);
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  ['name', 'description', 'image', 'icon', 'isActive'].forEach((f) => {
    if (req.body[f] !== undefined) category[f] = req.body[f];
  });
  await category.save();
  ApiResponse.success(res, 200, 'Category updated', category);
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');
  const productCount = await Product.countDocuments({ category: category._id });
  if (productCount > 0) {
    throw new ApiError(400, `Cannot delete category with ${productCount} active products`);
  }
  await Category.deleteOne({ _id: category._id });
  ApiResponse.success(res, 200, 'Category deleted');
});

module.exports = { getCategories, getCategoryById, createCategory, updateCategory, deleteCategory };
