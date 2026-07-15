import React, { useEffect, useState, useCallback } from 'react';
import {
  Container, Card, CardContent, Typography, Box, Chip, Stepper, Step, StepLabel,
  Skeleton, Alert, Button, Grid, Divider,
} from '@mui/material';
import { LocalShipping, ArrowBack } from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { orderService } from '../services/orderService';

const STAGES = ['Processing', 'Packed', 'Shipped', 'Out For Delivery', 'Delivered'];

const Tracking = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await orderService.trackOrder(orderId);
      setData(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load tracking information');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Skeleton height={60} />
        <Skeleton height={200} sx={{ mt: 2 }} />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
        <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
        <Button variant="contained" onClick={() => navigate('/orders')}>Back to Orders</Button>
      </Container>
    );
  }

  const shipment = data?.shipment;
  const activeStep = shipment ? STAGES.indexOf(shipment.currentStatus) : 0;

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)} sx={{ mb: 2 }}>Back</Button>
      <Card sx={{ p: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <LocalShipping color="primary" />
            <Typography variant="h5" fontWeight={700}>Track Your Order</Typography>
          </Box>
          <Typography color="text.secondary" sx={{ mb: 3 }}>Order #{orderId.slice(-8).toUpperCase()}</Typography>

          <Chip label={data?.orderStatus || 'Pending'} color="primary" sx={{ mb: 3 }} />

          {shipment ? (
            <>
              <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
                {STAGES.map((stage) => (
                  <Step key={stage}><StepLabel>{stage}</StepLabel></Step>
                ))}
              </Stepper>

              <Grid container spacing={2} sx={{ mb: 2 }}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Current Location</Typography>
                  <Typography variant="body1" fontWeight={600}>{shipment.currentLocation || 'In transit'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Estimated Delivery</Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {shipment.estimatedDelivery ? new Date(shipment.estimatedDelivery).toLocaleDateString() : 'TBD'}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>Completed Steps</Typography>
              {shipment.steps.filter((s) => s.status === 'completed').map((s, idx) => (
                <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid', borderColor: 'grey.100' }}>
                  <Typography variant="body2">{s.stage} {s.location ? `— ${s.location}` : ''}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {s.timestamp ? new Date(s.timestamp).toLocaleString() : ''}
                  </Typography>
                </Box>
              ))}
            </>
          ) : (
            <Alert severity="info">Tracking information will appear once your order is confirmed.</Alert>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default Tracking;
