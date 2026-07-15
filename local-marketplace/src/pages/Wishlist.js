import React, { useEffect, useState } from 'react';
import { Container, Grid, Card, CardMedia, CardContent, Typography, IconButton, Button, Box } from '@mui/material';
import { Favorite, AddShoppingCart } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { wishlistService } from '../services/wishlistService';
import { useCart } from '../context/CartContext';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400';

const Wishlist = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const data = await wishlistService.getWishlist();
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleRemove = async (productId) => {
    await wishlistService.toggleWishlist(productId);
    load();
  };

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>My Wishlist</Typography>
      {!loading && items.length === 0 && (
        <Box sx={{ py: 8, textAlign: 'center' }}>
          <Typography color="text.secondary" sx={{ mb: 2 }}>Your wishlist is empty.</Typography>
          <Button variant="contained" onClick={() => navigate('/products')}>Browse Products</Button>
        </Box>
      )}
      <Grid container spacing={3}>
        {items.map((product) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={product._id}>
            <Card>
              <CardMedia
                component="img" height={180} image={product.images?.[0] || PLACEHOLDER} alt={product.name}
                sx={{ cursor: 'pointer' }} onClick={() => navigate(`/products/${product._id}`)}
              />
              <CardContent>
                <Typography variant="subtitle1" noWrap>{product.name}</Typography>
                <Typography variant="h6" color="primary" sx={{ mb: 1 }}>
                  ₹{product.discountPrice > 0 ? product.discountPrice : product.price}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    fullWidth variant="contained" size="small" startIcon={<AddShoppingCart />}
                    onClick={() => addToCart(product, 1)}
                  >
                    Add to Cart
                  </Button>
                  <IconButton color="secondary" onClick={() => handleRemove(product._id)}>
                    <Favorite />
                  </IconButton>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default Wishlist;
