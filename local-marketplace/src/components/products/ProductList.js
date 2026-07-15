import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Grid, Card, CardContent, CardMedia, Typography, Button, Box, Chip,
  Rating, TextField, FormControl, InputLabel, Select, MenuItem, Pagination,
  Dialog, DialogContent, IconButton, Skeleton,
} from '@mui/material';
import { AddShoppingCart, QrCodeScanner, Visibility, Search, FavoriteBorder } from '@mui/icons-material';
import { productService, categoryService } from '../../services/productService';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { wishlistService } from '../../services/wishlistService';
import { useNavigate, useLocation } from 'react-router-dom';
import QRCode from 'react-qr-code';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400';

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const [rating, setRating] = useState(0);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [qrProduct, setQrProduct] = useState(null);

  const { addToCart } = useCart();
  const { isAuthenticated, isBuyer } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    categoryService.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cat = params.get('category');
    const kw = params.get('keyword');
    if (cat) setCategory(cat);
    if (kw) setKeyword(kw);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, sort };
      if (keyword) params.keyword = keyword;
      if (category) params.category = category;
      if (rating) params.rating = rating;
      if (priceRange) {
        const [min, max] = priceRange.split('-');
        if (min) params.minPrice = min;
        if (max) params.maxPrice = max;
      }
      const res = await productService.getProducts(params);
      setProducts(res.data);
      setMeta(res.meta);
    } catch (err) {
      console.error('Error loading products:', err);
    } finally {
      setLoading(false);
    }
  }, [page, sort, keyword, category, rating, priceRange]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => setPage(1), [keyword, category, priceRange, rating, sort]);

  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    await addToCart(product, 1);
  };

  const handleToggleWishlist = async (product) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    try {
      await wishlistService.toggleWishlist(product._id);
    } catch (err) {
      // no-op
    }
  };

  const clearFilters = () => {
    setKeyword('');
    setCategory('');
    setPriceRange('');
    setRating(0);
    setSort('newest');
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4, p: 3, bgcolor: 'background.paper', borderRadius: 3, boxShadow: 1 }}>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
          Discover Local Products
        </Typography>

        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth label="Search Products" variant="outlined"
              value={keyword} onChange={(e) => setKeyword(e.target.value)}
              InputProps={{ startAdornment: <Search sx={{ color: 'text.secondary', mr: 1 }} /> }}
            />
          </Grid>
          <Grid item xs={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select value={category} label="Category" onChange={(e) => setCategory(e.target.value)}>
                <MenuItem value="">All Categories</MenuItem>
                {categories.map((c) => (
                  <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Price Range</InputLabel>
              <Select value={priceRange} label="Price Range" onChange={(e) => setPriceRange(e.target.value)}>
                <MenuItem value="">All Prices</MenuItem>
                <MenuItem value="0-200">₹0 - ₹200</MenuItem>
                <MenuItem value="200-500">₹200 - ₹500</MenuItem>
                <MenuItem value="500-1500">₹500 - ₹1500</MenuItem>
                <MenuItem value="1500-999999">₹1500+</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Min Rating</InputLabel>
              <Select value={rating} label="Min Rating" onChange={(e) => setRating(e.target.value)}>
                <MenuItem value={0}>Any Rating</MenuItem>
                <MenuItem value={4}>4+ Stars</MenuItem>
                <MenuItem value={3}>3+ Stars</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={6} md={2}>
            <FormControl fullWidth>
              <InputLabel>Sort By</InputLabel>
              <Select value={sort} label="Sort By" onChange={(e) => setSort(e.target.value)}>
                <MenuItem value="newest">Newest</MenuItem>
                <MenuItem value="price_asc">Price: Low to High</MenuItem>
                <MenuItem value="price_desc">Price: High to Low</MenuItem>
                <MenuItem value="rating">Top Rated</MenuItem>
                <MenuItem value="popularity">Popularity</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={1}>
            <Button variant="outlined" fullWidth onClick={clearFilters} sx={{ height: '56px' }}>Clear</Button>
          </Grid>
        </Grid>
      </Box>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        {loading ? 'Loading products…' : `Showing ${products.length} of ${meta.total} products`}
      </Typography>

      <Grid container spacing={3}>
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
                <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
                <Skeleton height={30} sx={{ mt: 1 }} />
                <Skeleton height={20} width="60%" />
              </Grid>
            ))
          : products.map((product) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
                <Card className="hover-lift" sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                  <IconButton
                    size="small"
                    onClick={() => handleToggleWishlist(product)}
                    sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(255,255,255,0.85)', zIndex: 2 }}
                  >
                    <FavoriteBorder fontSize="small" />
                  </IconButton>
                  <CardMedia
                    component="img" sx={{ height: 200, objectFit: 'cover', cursor: 'pointer' }}
                    image={product.images?.[0] || PLACEHOLDER} alt={product.name}
                    onClick={() => navigate(`/products/${product._id}`)}
                  />
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" component="h3" gutterBottom noWrap>{product.name}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2, height: 40, overflow: 'hidden' }}>
                      {product.description?.substring(0, 90)}…
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Rating value={product.rating || 0} readOnly size="small" precision={0.5} />
                      <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                        ({product.numReviews || 0})
                      </Typography>
                    </Box>
                    <Chip label={product.category?.name || 'General'} size="small" color="primary" variant="outlined" sx={{ mb: 2 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box>
                        {product.discountPrice > 0 ? (
                          <>
                            <Typography variant="h6" color="primary" component="span">₹{product.discountPrice}</Typography>
                            <Typography variant="body2" color="text.secondary" component="span" sx={{ textDecoration: 'line-through', ml: 1 }}>
                              ₹{product.price}
                            </Typography>
                          </>
                        ) : (
                          <Typography variant="h6" color="primary">₹{product.price}</Typography>
                        )}
                      </Box>
                      <Typography variant="body2" color="text.secondary">Stock: {product.stock}</Typography>
                    </Box>
                  </CardContent>
                  <Box sx={{ p: 2, pt: 0, display: 'flex', gap: 1 }}>
                    <Button
                      variant="contained" startIcon={<AddShoppingCart />} fullWidth
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock === 0 || (isAuthenticated && !isBuyer)}
                    >
                      {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                    </Button>
                    <IconButton color="primary" onClick={() => setQrProduct(product)} title="Show QR / Journey">
                      <QrCodeScanner />
                    </IconButton>
                    <IconButton color="secondary" onClick={() => navigate(`/products/${product._id}`)} title="View Details">
                      <Visibility />
                    </IconButton>
                  </Box>
                </Card>
              </Grid>
            ))}
      </Grid>

      {!loading && products.length === 0 && (
        <Box textAlign="center" sx={{ py: 8 }}>
          <Typography variant="h6" color="text.secondary">No products found matching your criteria</Typography>
          <Button variant="outlined" onClick={clearFilters} sx={{ mt: 2 }}>Clear Filters</Button>
        </Box>
      )}

      {meta.totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination count={meta.totalPages} page={page} onChange={(e, v) => setPage(v)} color="primary" />
        </Box>
      )}

      <Dialog open={!!qrProduct} onClose={() => setQrProduct(null)} maxWidth="sm" fullWidth>
        <DialogContent sx={{ textAlign: 'center', py: 4 }}>
          {qrProduct && (
            <>
              <Typography variant="h5" gutterBottom>{qrProduct.name}</Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Scan to see this product&apos;s farm-to-shelf journey
              </Typography>
              <Box sx={{ my: 3, display: 'flex', justifyContent: 'center' }}>
                {qrProduct.qrCode ? (
                  <img src={qrProduct.qrCode} alt="Product QR" width={200} height={200} />
                ) : (
                  <QRCode value={`${window.location.origin}/journey/${qrProduct._id}`} size={200} />
                )}
              </Box>
              <Typography variant="body1" sx={{ mt: 2 }}>Price: <strong>₹{qrProduct.discountPrice > 0 ? qrProduct.discountPrice : qrProduct.price}</strong></Typography>
              <Button variant="contained" sx={{ mt: 2 }} onClick={() => navigate(`/journey/${qrProduct._id}`)}>
                View Product Journey
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default ProductList;
