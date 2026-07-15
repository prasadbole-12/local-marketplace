const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductVideo,
  getRelatedProducts,
} = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');
const { createProductValidator } = require('../validators/productValidator');
const upload = require('../middleware/upload');

router.get('/', getProducts);
router.get('/:id', getProductById);
router.get('/:id/related', getRelatedProducts);

router.post(
  '/',
  protect,
  authorize('seller', 'admin'),
  upload.array('images', 8),
  createProductValidator,
  validateRequest,
  createProduct
);
router.put('/:id', protect, authorize('seller', 'admin'), upload.array('images', 8), updateProduct);
router.delete('/:id', protect, authorize('seller', 'admin'), deleteProduct);
router.post('/:id/videos', protect, authorize('seller', 'admin'), upload.array('videos', 4), uploadProductVideo);

module.exports = router;
