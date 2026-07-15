import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Grid, Card, CardContent, CardMedia, Typography, Button, Box, Rating, Chip,
  TextField, Avatar, Paper, Tabs, Tab, IconButton, Skeleton, Alert,
} from '@mui/material';
import {
  AddShoppingCart, Share, Favorite, QrCodeScanner, LocalShipping, AssignmentReturn, Store, Timeline,
} from '@mui/icons-material';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import { productService } from '../../services/productService';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { wishlistService } from '../../services/wishlistService';
import ReviewSection from '../reviews/ReviewSection';
import QRCode from 'react-qr-code';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState(0);
  const [showQR, setShowQR] = useState(false);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { isAuthenticated, isBuyer } = useAuth();
  const navigate = useNavigate();

  const loadProduct = useCallback(async () => {
    setLoading(true);
    try {
      const data = await productService.getProductById(id);
      setProduct(data);
      setActiveImage(0);
      productService.getRelatedProducts(id).then(setRelated).catch(() => {});
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { loadProduct(); }, [id, loadProduct]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }
    await addToCart(product, quantity);
  };

  const handleAddToWishlist = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }
    await wishlistService.toggleWishlist(product._id);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text: product.description, url: window.location.href });
      } catch (error) { /* cancelled */ }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Product link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={6}><Skeleton variant="rectangular" height={420} sx={{ borderRadius: 2 }} /></Grid>
          <Grid item xs={12} md={6}>
            <Skeleton height={50} width="70%" />
            <Skeleton height={30} width="40%" />
            <Skeleton height={80} />
            <Skeleton height={50} />
          </Grid>
        </Grid>
      </Container>
    );
  }

  if (!product) {
    return (
      <Container sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h5">Product not found</Typography>
        <Button sx={{ mt: 2 }} variant="contained" onClick={() => navigate('/products')}>Back to Shop</Button>
      </Container>
    );
  }

  const images = product.images?.length ? product.images : [PLACEHOLDER];
  const finalPrice = product.discountPrice > 0 ? product.discountPrice : product.price;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 2 }}>
            <CardMedia component="img" image={images[activeImage]} alt={product.name} sx={{ height: 420, objectFit: 'cover' }} />
          </Card>
          {images.length > 1 && (
            <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto' }}>
              {images.map((img, idx) => (
                <Box
                  key={idx} component="img" src={img} alt=""
                  onClick={() => setActiveImage(idx)}
                  sx={{
                    width: 72, height: 72, objectFit: 'cover', borderRadius: 1, cursor: 'pointer',
                    border: idx === activeImage ? '2px solid' : '2px solid transparent', borderColor: idx === activeImage ? 'primary.main' : 'transparent',
                  }}
                />
              ))}
            </Box>
          )}
          {product.videos?.length > 0 && (
            <Box sx={{ mt: 3 }}>
              <Typography variant="h6" gutterBottom>Behind the Scenes</Typography>
              <Grid container spacing={2}>
                {product.videos.map((v, idx) => (
                  <Grid item xs={12} sm={6} key={idx}>
                    <video src={v.url} controls style={{ width: '100%', borderRadius: 8 }} />
                    <Typography variant="caption" color="text.secondary">{v.title}</Typography>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="h4" component="h1" gutterBottom>{product.name}</Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
            <Rating value={product.rating || 0} readOnly precision={0.5} />
            <Typography variant="body2" color="text.secondary">({product.numReviews || 0} reviews)</Typography>
            <Chip label={product.category?.name || 'General'} color="primary" variant="outlined" />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: 1 }}>
            <Typography variant="h3" color="primary">₹{finalPrice}</Typography>
            {product.discountPrice > 0 && (
              <Typography variant="h6" color="text.secondary" sx={{ textDecoration: 'line-through' }}>₹{product.price}</Typography>
            )}
            <Typography variant="body2" color="text.secondary">/ {product.unit}</Typography>
          </Box>

          <Typography variant="body1" paragraph sx={{ lineHeight: 1.8 }}>{product.description}</Typography>

          <Box sx={{ mb: 3 }}>
            <Typography variant="body1" color={product.stock > 0 ? 'success.main' : 'error.main'} sx={{ fontWeight: 'bold' }}>
              {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
              <Store sx={{ mr: 1, color: 'text.secondary' }} />
              <Typography variant="body2" color="text.secondary">
                Sold by: <strong>{product.seller?.businessName || product.seller?.name || 'Local Seller'}</strong>
              </Typography>
            </Box>
          </Box>

          <Box sx={{ mb: 3 }}>
            <Typography variant="body1" gutterBottom sx={{ fontWeight: 'bold' }}>Quantity</Typography>
            <TextField
              type="number" value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock || 1, parseInt(e.target.value, 10) || 1)))}
              inputProps={{ min: 1, max: product.stock }} sx={{ width: 100 }} size="small"
            />
          </Box>

          {isAuthenticated && !isBuyer && (
            <Alert severity="info" sx={{ mb: 2 }}>Only buyer accounts can purchase products.</Alert>
          )}

          <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
            <Button
              variant="contained" size="large" startIcon={<AddShoppingCart />} onClick={handleAddToCart}
              disabled={product.stock === 0 || (isAuthenticated && !isBuyer)} sx={{ flexGrow: 1, py: 1.5 }}
            >
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </Button>
            <IconButton color="primary" onClick={handleAddToWishlist} sx={{ border: 1, borderColor: 'grey.300' }}><Favorite /></IconButton>
            <IconButton color="primary" onClick={handleShare} sx={{ border: 1, borderColor: 'grey.300' }}><Share /></IconButton>
            <IconButton color="primary" onClick={() => setShowQR(true)} sx={{ border: 1, borderColor: 'grey.300' }}><QrCodeScanner /></IconButton>
          </Box>

          <Button
            component={RouterLink} to={`/journey/${product._id}`}
            variant="outlined" startIcon={<Timeline />} fullWidth sx={{ mb: 3 }}
          >
            View Farm-to-Shelf Journey
          </Button>

          <Paper sx={{ p: 3, bgcolor: 'grey.50' }}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <LocalShipping sx={{ mr: 1, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="body2" fontWeight="bold">Local Delivery</Typography>
                    <Typography variant="caption" color="text.secondary">Within 3-4 days</Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <AssignmentReturn sx={{ mr: 1, color: 'primary.main' }} />
                  <Box>
                    <Typography variant="body2" fontWeight="bold">Easy Returns</Typography>
                    <Typography variant="caption" color="text.secondary">7-day guarantee</Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
          <Tab label="Description" />
          <Tab label="Reviews" />
          <Tab label="Seller Info" />
        </Tabs>

        <Box sx={{ mt: 3 }}>
          {activeTab === 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Product Description</Typography>
                <Typography variant="body1" sx={{ lineHeight: 1.8 }}>{product.description}</Typography>
                {product.tags?.length > 0 && (
                  <Box sx={{ mt: 3, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {product.tags.map((tag, idx) => <Chip key={idx} label={tag} size="small" />)}
                  </Box>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === 1 && <ReviewSection productId={product._id} />}

          {activeTab === 2 && (
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <Avatar
                    src={product.seller?.businessLogo}
                    sx={{ width: 60, height: 60, bgcolor: 'secondary.main', mr: 2, fontSize: '1.5rem' }}
                  >
                    {(product.seller?.businessName || product.seller?.name || 'S').charAt(0).toUpperCase()}
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{product.seller?.businessName || product.seller?.name}</Typography>
                    <Typography variant="body2" color="text.secondary">Local Seller</Typography>
                  </Box>
                </Box>
                <Typography variant="body1" paragraph>
                  {product.seller?.businessDescription || 'This seller is dedicated to providing high-quality local products.'}
                </Typography>
              </CardContent>
            </Card>
          )}
        </Box>
      </Box>

      {related.length > 0 && (
        <Box sx={{ mt: 6 }}>
          <Typography variant="h5" gutterBottom fontWeight={700}>Related Products</Typography>
          <Grid container spacing={2}>
            {related.map((p) => (
              <Grid item xs={6} sm={4} md={3} key={p._id}>
                <Card sx={{ cursor: 'pointer' }} onClick={() => navigate(`/products/${p._id}`)}>
                  <CardMedia component="img" height={140} image={p.images?.[0] || PLACEHOLDER} alt={p.name} />
                  <CardContent>
                    <Typography variant="body1" noWrap>{p.name}</Typography>
                    <Typography variant="body2" color="primary">₹{p.discountPrice > 0 ? p.discountPrice : p.price}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {showQR && (
        <Box
          sx={{ position: 'fixed', inset: 0, bgcolor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1300 }}
          onClick={() => setShowQR(false)}
        >
          <Box sx={{ bgcolor: 'white', p: 4, borderRadius: 2, textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <Typography variant="h6" gutterBottom>Scan for Product Journey</Typography>
            {product.qrCode ? (
              <img src={product.qrCode} alt="Product QR" width={200} height={200} />
            ) : (
              <QRCode value={`${window.location.origin}/journey/${product._id}`} size={200} />
            )}
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>Scan to trace this product&apos;s journey</Typography>
            <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'center' }}>
              <Button variant="outlined" onClick={() => setShowQR(false)}>Close</Button>
              <Button variant="contained" onClick={() => { setShowQR(false); navigate(`/journey/${product._id}`); }}>Open Journey</Button>
            </Box>
          </Box>
        </Box>
      )}
    </Container>
  );
};

export default ProductDetail;
