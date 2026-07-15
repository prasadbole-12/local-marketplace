const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const { User } = require('../models');
const { persistFiles } = require('../services/uploadService');

const updateProfile = asyncHandler(async (req, res) => {
  const fields = ['name', 'phone', 'businessName', 'businessDescription'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) req.user[f] = req.body[f];
  });

  if (req.file) {
    const [uploaded] = await persistFiles([req.file], req);
    if (req.user.role === 'seller') req.user.businessLogo = uploaded.url;
    else req.user.avatar = uploaded.url;
  }

  await req.user.save();
  ApiResponse.success(res, 200, 'Profile updated', req.user.toSafeObject());
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new ApiError(401, 'Current password is incorrect');
  user.password = newPassword;
  await user.save();
  ApiResponse.success(res, 200, 'Password changed successfully');
});

const addAddress = asyncHandler(async (req, res) => {
  req.user.addresses.push(req.body);
  if (req.user.addresses.length === 1) req.user.addresses[0].isDefault = true;
  await req.user.save();
  ApiResponse.success(res, 201, 'Address added', req.user.addresses);
});

const updateAddress = asyncHandler(async (req, res) => {
  const address = req.user.addresses.id(req.params.addressId);
  if (!address) throw new ApiError(404, 'Address not found');
  Object.assign(address, req.body);
  await req.user.save();
  ApiResponse.success(res, 200, 'Address updated', req.user.addresses);
});

const deleteAddress = asyncHandler(async (req, res) => {
  req.user.addresses.pull({ _id: req.params.addressId });
  await req.user.save();
  ApiResponse.success(res, 200, 'Address removed', req.user.addresses);
});

module.exports = { updateProfile, changePassword, addAddress, updateAddress, deleteAddress };
