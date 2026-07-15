import React, { useEffect, useState, useCallback } from 'react';
import {
  Container, Card, CardContent, Typography, Box, Avatar, Chip, Divider,
  Skeleton, Button, Alert,
} from '@mui/material';
import {
  Timeline, TimelineItem, TimelineSeparator, TimelineDot, TimelineConnector, TimelineContent, TimelineOppositeContent,
} from '@mui/lab';
import {
  Agriculture, VerifiedUser, CleaningServices, Inventory2, LocalShipping,
  Warehouse, Storefront, DeliveryDining, CheckCircle, ArrowBack,
} from '@mui/icons-material';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import { journeyService } from '../services/journeyService';
import { productService } from '../services/productService';

const STAGE_ICON = {
  Harvested: <Agriculture />,
  'Quality Checking': <VerifiedUser />,
  Cleaning: <CleaningServices />,
  Packing: <Inventory2 />,
  Transportation: <LocalShipping />,
  Warehouse: <Warehouse />,
  'Local Shop': <Storefront />,
  'Out For Delivery': <DeliveryDining />,
  Delivered: <CheckCircle />,
  Custom: <CheckCircle />,
};

const ProductJourney = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [journey, setJourney] = useState(null);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [journeyData, productData] = await Promise.all([
        journeyService.getJourney(productId).catch(() => null),
        productService.getProductById(productId).catch(() => null),
      ]);
      setJourney(journeyData);
      setProduct(productData);
      if (!journeyData && !productData) setError('Product journey not found.');
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Skeleton height={60} />
        <Skeleton height={300} sx={{ mt: 2 }} />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
        <Alert severity="warning" sx={{ mb: 3 }}>{error}</Alert>
        <Button variant="contained" onClick={() => navigate('/products')}>Browse Products</Button>
      </Container>
    );
  }

  const steps = journey?.steps?.slice().sort((a, b) => a.order - b.order) || [];

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)} sx={{ mb: 2 }}>Back</Button>

      <Card
        sx={{
          mb: 4, p: 3, background: 'linear-gradient(135deg, rgba(46,134,171,0.08), rgba(162,59,114,0.08))',
          border: '1px solid rgba(46,134,171,0.15)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Avatar
            src={product?.images?.[0]}
            variant="rounded"
            sx={{ width: 84, height: 84 }}
          >
            {product?.name?.charAt(0)}
          </Avatar>
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h4" fontWeight={700}>{product?.name || 'Product Journey'}</Typography>
            <Typography color="text.secondary">
              Sold by {product?.seller?.businessName || product?.seller?.name || journey?.seller?.businessName || 'Local Seller'}
            </Typography>
            {journey?.currentStage && (
              <Chip label={`Current stage: ${journey.currentStage}`} color="success" size="small" sx={{ mt: 1 }} />
            )}
          </Box>
          {product && (
            <Button component={RouterLink} to={`/products/${product._id}`} variant="outlined">
              View Product
            </Button>
          )}
        </Box>
      </Card>

      <Typography variant="h5" fontWeight={700} gutterBottom>Farm-to-Shelf Timeline</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Complete transparency — see exactly how this product reached you.
      </Typography>

      {steps.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography color="text.secondary">
            The seller hasn&apos;t published journey details for this product yet.
          </Typography>
        </Card>
      ) : (
        <Timeline position="right">
          {steps.map((step, idx) => (
            <TimelineItem key={step._id || idx}>
              <TimelineOppositeContent sx={{ flex: 0.25 }} color="text.secondary">
                {step.timestamp ? new Date(step.timestamp).toLocaleDateString() : ''}
              </TimelineOppositeContent>
              <TimelineSeparator>
                <TimelineDot color={step.status === 'completed' ? 'success' : 'grey'}>
                  {STAGE_ICON[step.stage] || <CheckCircle />}
                </TimelineDot>
                {idx < steps.length - 1 && <TimelineConnector />}
              </TimelineSeparator>
              <TimelineContent>
                <Card variant="outlined" sx={{ mb: 2 }}>
                  <CardContent>
                    <Typography variant="h6">{step.title || step.stage}</Typography>
                    <Chip label={step.stage} size="small" sx={{ mb: 1 }} />
                    {step.description && <Typography variant="body2" sx={{ mb: 1 }}>{step.description}</Typography>}
                    {step.location && (
                      <Typography variant="caption" color="text.secondary" display="block">📍 {step.location}</Typography>
                    )}
                    {step.images?.length > 0 && (
                      <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                        {step.images.map((img, i) => (
                          <Box key={i} component="img" src={img} sx={{ width: 90, height: 90, borderRadius: 1, objectFit: 'cover' }} />
                        ))}
                      </Box>
                    )}
                    {step.video && (
                      <Box sx={{ mt: 1 }}>
                        <video src={step.video} controls style={{ width: '100%', maxWidth: 320, borderRadius: 8 }} />
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>
      )}

      {journey?.estimatedDelivery && (
        <>
          <Divider sx={{ my: 3 }} />
          <Typography variant="body1">
            <strong>Estimated Delivery:</strong> {new Date(journey.estimatedDelivery).toLocaleDateString()}
          </Typography>
        </>
      )}
    </Container>
  );
};

export default ProductJourney;
