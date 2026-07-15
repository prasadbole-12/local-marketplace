const express = require('express');
const router = express.Router();
const { getDashboardStats, getMyProducts, getMyCustomers } = require('../controllers/sellerController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('seller'));

router.get('/dashboard', getDashboardStats);
router.get('/products', getMyProducts);
router.get('/customers', getMyCustomers);

module.exports = router;
