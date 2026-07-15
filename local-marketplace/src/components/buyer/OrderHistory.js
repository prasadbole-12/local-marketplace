import React, { useEffect, useState } from 'react';
import {
  Container, Typography, Box, Chip, Button, Divider, Grid, Accordion,
  AccordionSummary, AccordionDetails, Alert,
} from '@mui/material';
import { ExpandMore, LocalShipping, Cancel } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../../services/orderService';

const statusColor = (status) => {
  if (status === 'Delivered') return 'success';
  if (status === 'Cancelled') return 'error';
  if (['Shipped', 'Out For Delivery'].includes(status)) return 'info';
  return 'primary';
};

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const data = await orderService.getMyOrders();
      setOrders(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this order?')) return;
    await orderService.cancelOrder(id, 'Cancelled by buyer');
    load();
  };

  if (!loading && orders.length === 0) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>No orders yet</Typography>
        <Button variant="contained" onClick={() => navigate('/products')}>Start Shopping</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>My Orders</Typography>

      {orders.map((order) => (
        <Accordion key={order._id} sx={{ mb: 2 }}>
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Grid container alignItems="center" spacing={2}>
              <Grid item xs={12} sm={4}>
                <Typography fontWeight={600}>Order #{order._id.slice(-8).toUpperCase()}</Typography>
                <Typography variant="caption" color="text.secondary">{new Date(order.createdAt).toLocaleDateString()}</Typography>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Chip size="small" label={order.orderStatus} color={statusColor(order.orderStatus)} />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Typography variant="body2">₹{order.totalPrice.toFixed(2)}</Typography>
              </Grid>
            </Grid>
          </AccordionSummary>
          <AccordionDetails>
            {order.items.map((item, idx) => (
              <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">{item.name} × {item.quantity}</Typography>
                <Typography variant="body2">₹{(item.price * item.quantity).toFixed(2)}</Typography>
              </Box>
            ))}
            <Divider sx={{ my: 2 }} />
            <Typography variant="body2" color="text.secondary">
              Deliver to: {order.shippingAddress?.fullName}, {order.shippingAddress?.line1}, {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.postalCode}
            </Typography>
            {order.cancelReason && <Alert severity="warning" sx={{ mt: 2 }}>{order.cancelReason}</Alert>}
            <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
              <Button size="small" variant="outlined" startIcon={<LocalShipping />} onClick={() => navigate(`/orders/${order._id}/track`)}>
                Track Order
              </Button>
              {!['Shipped', 'Out For Delivery', 'Delivered', 'Cancelled'].includes(order.orderStatus) && (
                <Button size="small" color="error" startIcon={<Cancel />} onClick={() => handleCancel(order._id)}>
                  Cancel Order
                </Button>
              )}
            </Box>
          </AccordionDetails>
        </Accordion>
      ))}
    </Container>
  );
};

export default OrderHistory;
