import React, { useState } from 'react';
import {
  Container, Grid, Card, CardContent, Typography, Button, Box, TextField, Divider, Alert,
  Stepper, Step, StepLabel, CircularProgress, RadioGroup, FormControlLabel, Radio,
} from '@mui/material';
import { ShoppingCartCheckout, Done } from '@mui/icons-material';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { orderService } from '../../services/orderService';
import { useNavigate } from 'react-router-dom';

const steps = ['Shipping Information', 'Payment Method', 'Confirmation'];

const Checkout = () => {
  const { cart, cartItems, clearCart } = useCart();
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [placedOrder, setPlacedOrder] = useState(null);

  const defaultAddress = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [shipping, setShipping] = useState({
    fullName: defaultAddress?.fullName || user?.name || '',
    phone: defaultAddress?.phone || user?.phone || '',
    line1: defaultAddress?.line1 || '',
    line2: defaultAddress?.line2 || '',
    city: defaultAddress?.city || '',
    state: defaultAddress?.state || '',
    postalCode: defaultAddress?.postalCode || '',
    country: defaultAddress?.country || 'India',
  });

  const handleShippingChange = (e) => setShipping({ ...shipping, [e.target.name]: e.target.value });

  const validShipping = () =>
    shipping.fullName && shipping.phone && shipping.line1 && shipping.city && shipping.state && shipping.postalCode;

  const handleNext = () => {
    setError('');
    if (activeStep === 0 && !validShipping()) {
      setError('Please fill in all required shipping fields.');
      return;
    }
    setActiveStep((s) => s + 1);
  };
  const handleBack = () => setActiveStep((s) => s - 1);

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError('');
    try {
      const order = await orderService.placeOrder({ shippingAddress: shipping, paymentMethod });
      setPlacedOrder(order);
      await clearCart();
      refreshUser().catch(() => {});
      setActiveStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0 && !placedOrder) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>Your cart is empty</Typography>
        <Button variant="contained" onClick={() => navigate('/products')}>Browse Products</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom fontWeight={700}>Checkout</Typography>
      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => <Step key={label}><StepLabel>{label}</StepLabel></Step>)}
      </Stepper>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          {activeStep === 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Shipping Address</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Full Name" name="fullName" value={shipping.fullName} onChange={handleShippingChange} required />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Phone" name="phone" value={shipping.phone} onChange={handleShippingChange} required />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth label="Address Line 1" name="line1" value={shipping.line1} onChange={handleShippingChange} required />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth label="Address Line 2 (optional)" name="line2" value={shipping.line2} onChange={handleShippingChange} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField fullWidth label="City" name="city" value={shipping.city} onChange={handleShippingChange} required />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField fullWidth label="State" name="state" value={shipping.state} onChange={handleShippingChange} required />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField fullWidth label="Postal Code" name="postalCode" value={shipping.postalCode} onChange={handleShippingChange} required />
                  </Grid>
                </Grid>
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                  <Button variant="contained" onClick={handleNext}>Continue to Payment</Button>
                </Box>
              </CardContent>
            </Card>
          )}

          {activeStep === 1 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>Payment Method</Typography>
                <RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                  <FormControlLabel value="COD" control={<Radio />} label="Cash on Delivery" />
                  <FormControlLabel value="UPI" control={<Radio />} label="UPI" />
                  <FormControlLabel value="CARD" control={<Radio />} label="Credit / Debit Card" />
                </RadioGroup>
                <Alert severity="info" sx={{ mt: 2 }}>
                  This is a demo checkout — no real payment is processed for UPI/Card options.
                </Alert>
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                  <Button onClick={handleBack}>Back</Button>
                  <Button
                    variant="contained" startIcon={loading ? <CircularProgress size={18} /> : <ShoppingCartCheckout />}
                    onClick={handlePlaceOrder} disabled={loading}
                  >
                    {loading ? 'Placing Order…' : 'Place Order'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          )}

          {activeStep === 2 && placedOrder && (
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 4 }}>
                <Done sx={{ fontSize: 64, color: 'success.main', mb: 2 }} />
                <Typography variant="h5" gutterBottom>Order Placed Successfully!</Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                  Order #{placedOrder._id.slice(-8).toUpperCase()} — Total ₹{placedOrder.totalPrice.toFixed(2)}
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                  <Button variant="outlined" onClick={() => navigate('/orders')}>View My Orders</Button>
                  <Button variant="contained" onClick={() => navigate(`/orders/${placedOrder._id}/track`)}>Track Order</Button>
                </Box>
              </CardContent>
            </Card>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ position: 'sticky', top: 90 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>Order Summary</Typography>
              {cartItems.map((item) => item.product && (
                <Box key={item.product._id} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2">{item.product.name} × {item.quantity}</Typography>
                  <Typography variant="body2">
                    ₹{((item.product.discountPrice > 0 ? item.product.discountPrice : item.product.price) * item.quantity).toFixed(2)}
                  </Typography>
                </Box>
              ))}
              <Divider sx={{ my: 2 }} />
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
              <Divider sx={{ my: 1 }} />
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h6">Total</Typography>
                <Typography variant="h6" color="primary">₹{(cart.totalPrice || 0).toFixed(2)}</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Checkout;
