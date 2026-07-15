import React, { useState } from 'react';
import {
  Container, Grid, Card, CardContent, Typography, Button, Box, IconButton, Divider, TextField, Paper,
} from '@mui/material';
import { Delete, Add, Remove, ShoppingCartCheckout, Store, LocalOffer } from '@mui/icons-material';
import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200';

const Cart = () => {
  const { cart, cartItems, removeFromCart, updateQuantity, clearCart, applyCoupon } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const navigate = useNavigate();

  const handleCheckout = () => navigate('/checkout');
  const handleApplyCoupon = () => {
    if (couponCode.trim()) applyCoupon(couponCode.trim());
  };

  if (cartItems.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box textAlign="center">
          <Typography variant="h4" gutterBottom>Your Cart is Empty</Typography>
          <Typography variant="body1" color="text.secondary" gutterBottom>
            Discover amazing local products and add them to your cart
          </Typography>
          <Button variant="contained" size="large" onClick={() => navigate('/products')} sx={{ mt: 3 }}>
            Start Shopping
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
        Shopping Cart ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})
      </Typography>

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              {cartItems.map((item, index) => {
                const product = item.product;
                if (!product) return null;
                const price = product.discountPrice > 0 ? product.discountPrice : product.price;
                return (
                  <Box key={product._id}>
                    {index > 0 && <Divider sx={{ my: 2 }} />}
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                      <Box
                        component="img" src={product.images?.[0] || PLACEHOLDER} alt={product.name}
                        sx={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 2, cursor: 'pointer' }}
                        onClick={() => navigate(`/products/${product._id}`)}
                      />
                      <Box sx={{ flexGrow: 1, minWidth: 150 }}>
                        <Typography variant="h6" gutterBottom>{product.name}</Typography>
                        <Typography variant="h6" color="primary">₹{price}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <IconButton size="small" onClick={() => updateQuantity(product._id, item.quantity - 1)} disabled={item.quantity <= 1}>
                          <Remove />
                        </IconButton>
                        <TextField
                          value={item.quantity}
                          onChange={(e) => updateQuantity(product._id, Math.max(1, parseInt(e.target.value, 10) || 1))}
                          inputProps={{ min: 1, style: { textAlign: 'center', width: 50 } }} size="small"
                        />
                        <IconButton size="small" onClick={() => updateQuantity(product._id, item.quantity + 1)} disabled={item.quantity >= product.stock}>
                          <Add />
                        </IconButton>
                      </Box>
                      <IconButton color="error" onClick={() => removeFromCart(product._id)}><Delete /></IconButton>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                      <Typography variant="body2" color="text.secondary">Stock: {product.stock} available</Typography>
                      <Typography variant="h6">₹{(price * item.quantity).toFixed(2)}</Typography>
                    </Box>
                  </Box>
                );
              })}
            </CardContent>
          </Card>

          <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
            <Button variant="outlined" onClick={() => navigate('/products')}>Continue Shopping</Button>
            <Button variant="outlined" color="error" onClick={clearCart}>Clear Cart</Button>
          </Box>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Order Summary</Typography>

              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  size="small" placeholder="Coupon code" value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)} fullWidth
                />
                <Button variant="outlined" startIcon={<LocalOffer />} onClick={handleApplyCoupon}>Apply</Button>
              </Box>

              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Subtotal</Typography>
                  <Typography variant="body2">₹{(cart.itemsPrice || 0).toFixed(2)}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Shipping</Typography>
                  <Typography variant="body2">{cart.shippingPrice === 0 ? 'FREE' : `₹${(cart.shippingPrice || 0).toFixed(2)}`}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">Tax</Typography>
                  <Typography variant="body2">₹{(cart.taxPrice || 0).toFixed(2)}</Typography>
                </Box>
                {cart.discount > 0 && (
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" color="success.main">Coupon Discount</Typography>
                    <Typography variant="body2" color="success.main">-₹{cart.discount.toFixed(2)}</Typography>
                  </Box>
                )}
                <Divider sx={{ my: 1 }} />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="h6">Total</Typography>
                  <Typography variant="h6" color="primary">₹{(cart.totalPrice || 0).toFixed(2)}</Typography>
                </Box>
              </Box>

              {cart.shippingPrice > 0 && (
                <Typography variant="body2" color="success.main" sx={{ mb: 2 }}>
                  Add ₹{(500 - (cart.itemsPrice || 0)).toFixed(2)} more for FREE shipping!
                </Typography>
              )}

              <Button variant="contained" fullWidth size="large" startIcon={<ShoppingCartCheckout />} onClick={handleCheckout} sx={{ mb: 2 }}>
                Proceed to Checkout
              </Button>

              <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                <Typography variant="body2" gutterBottom sx={{ fontWeight: 'bold' }}>
                  <Store sx={{ fontSize: 16, mr: 0.5 }} /> Local Market Guarantee
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  • Secure payment processing<br />
                  • Local seller protection<br />
                  • Easy returns within 7 days<br />
                  • Fast local delivery
                </Typography>
              </Paper>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Cart;
