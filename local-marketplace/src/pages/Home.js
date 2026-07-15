import React, { useEffect, useState } from 'react';
import {
  Container, Grid, Card, CardContent, CardMedia, Typography, Button, Box, Chip, Rating,
  Avatar, TextField, Skeleton,
} from '@mui/material';
import {
  QrCodeScanner, Storefront, Verified, LocalShipping, TrendingUp, ArrowForward, Email,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { productService, categoryService } from '../services/productService';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500';

const STATS = [
  { label: 'Local Sellers', value: '50+' },
  { label: 'Products Listed', value: '500+' },
  { label: 'Happy Customers', value: '80+' },
  { label: 'Cities Served', value: '15+' },
];

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      productService.getProducts({ sort: 'rating', limit: 8 }),
      categoryService.getCategories(),
    ])
      .then(([productsRes, categoriesRes]) => {
        setFeaturedProducts(productsRes.data);
        setCategories(categoriesRes.slice(0, 8));
      })
      .finally(() => setLoading(false));
  }, []);

  const sellers = Array.from(
    new Map(
      featuredProducts.filter((p) => p.seller).map((p) => [p.seller._id, p.seller])
    ).values()
  ).slice(0, 4);

  return (
    <Box>
      {/* Hero */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1B5E7B 0%, #2E86AB 50%, #A23B72 130%)',
          color: 'white', py: { xs: 8, md: 12 }, position: 'relative', overflow: 'hidden',
        }}
      >
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <Chip label="🌱 100% Transparent Local Sourcing" sx={{ mb: 2, bgcolor: 'rgba(255,255,255,0.15)', color: 'white' }} />
                <Typography variant="h2" fontWeight={800} sx={{ mb: 2, fontSize: { xs: '2.2rem', md: '3.2rem' } }}>
                  From Local Hands to Your Doorstep
                </Typography>
                <Typography variant="h6" sx={{ mb: 4, opacity: 0.9, fontWeight: 400 }}>
                  Shop fresh produce and handmade goods from verified local sellers.
                  Scan any product to trace its entire journey — farm to shelf.
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <Button variant="contained" size="large" sx={{ bgcolor: 'white', color: 'primary.main', '&:hover': { bgcolor: 'grey.100' } }} onClick={() => navigate('/products')}>
                    Shop Now
                  </Button>
                  <Button variant="outlined" size="large" startIcon={<QrCodeScanner />} sx={{ borderColor: 'white', color: 'white' }} onClick={() => navigate('/scan')}>
                    Scan a Product
                  </Button>
                </Box>
              </motion.div>
            </Grid>
            <Grid item xs={12} md={5}>
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }}>
                <Box
                  component="img"
                  src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=700"
                  alt="Fresh local produce"
                  sx={{ width: '100%', borderRadius: 4, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}
                />
              </motion.div>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Stats */}
      <Container maxWidth="lg" sx={{ mt: -5, position: 'relative', zIndex: 2 }}>
        <Card sx={{ borderRadius: 4, boxShadow: '0 12px 40px rgba(0,0,0,0.1)' }}>
          <Grid container>
            {STATS.map((s, idx) => (
              <Grid item xs={6} md={3} key={idx} sx={{ textAlign: 'center', py: 3, borderRight: idx < 3 ? { md: '1px solid #eee' } : 'none' }}>
                <Typography variant="h4" fontWeight={800} color="primary">{s.value}</Typography>
                <Typography variant="body2" color="text.secondary">{s.label}</Typography>
              </Grid>
            ))}
          </Grid>
        </Card>
      </Container>

      {/* How it works */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h4" fontWeight={700} textAlign="center" gutterBottom>How Product Transparency Works</Typography>
        <Typography color="text.secondary" textAlign="center" sx={{ mb: 5 }}>Every product carries its own story</Typography>
        <Grid container spacing={4}>
          {[
            { icon: <Storefront fontSize="large" />, title: 'Buy Local', desc: 'Choose from verified local sellers offering fresh, authentic products.' },
            { icon: <QrCodeScanner fontSize="large" />, title: 'Scan the QR Code', desc: 'Every product ships with a unique QR code linking to its journey.' },
            { icon: <LocalShipping fontSize="large" />, title: 'Track the Journey', desc: 'See every stage — harvest, packing, transport — with photos and timestamps.' },
          ].map((item, idx) => (
            <Grid item xs={12} md={4} key={idx}>
              <Card sx={{ p: 4, textAlign: 'center', height: '100%' }}>
                <Box sx={{ color: 'primary.main', mb: 2 }}>{item.icon}</Box>
                <Typography variant="h6" gutterBottom>{item.title}</Typography>
                <Typography variant="body2" color="text.secondary">{item.desc}</Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Categories */}
      <Box sx={{ bgcolor: 'grey.50', py: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="h4" fontWeight={700} gutterBottom>Shop by Category</Typography>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            {(loading ? Array.from({ length: 8 }) : categories).map((cat, idx) => (
              <Grid item xs={6} sm={3} key={cat?._id || idx}>
                {loading ? (
                  <Skeleton variant="rounded" height={120} />
                ) : (
                  <Card
                    sx={{ cursor: 'pointer', textAlign: 'center', p: 2, transition: '0.2s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}
                    onClick={() => navigate(`/products?category=${cat._id}`)}
                  >
                    <Avatar src={cat.image} variant="rounded" sx={{ width: 56, height: 56, mx: 'auto', mb: 1 }}>{cat.name.charAt(0)}</Avatar>
                    <Typography variant="body2" fontWeight={600} noWrap>{cat.name}</Typography>
                  </Card>
                )}
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Featured Products */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" fontWeight={700}>Top Rated Products</Typography>
          <Button endIcon={<ArrowForward />} onClick={() => navigate('/products')}>View All</Button>
        </Box>
        <Grid container spacing={3}>
          {(loading ? Array.from({ length: 4 }) : featuredProducts.slice(0, 8)).map((p, idx) => (
            <Grid item xs={12} sm={6} md={3} key={p?._id || idx}>
              {loading ? (
                <Skeleton variant="rounded" height={260} />
              ) : (
                <Card sx={{ cursor: 'pointer', height: '100%' }} onClick={() => navigate(`/products/${p._id}`)}>
                  <CardMedia component="img" height={160} image={p.images?.[0] || PLACEHOLDER} alt={p.name} />
                  <CardContent>
                    <Typography variant="subtitle1" noWrap>{p.name}</Typography>
                    <Rating value={p.rating || 0} readOnly size="small" precision={0.5} />
                    <Typography variant="h6" color="primary">₹{p.discountPrice > 0 ? p.discountPrice : p.price}</Typography>
                  </CardContent>
                </Card>
              )}
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Featured Sellers */}
      {sellers.length > 0 && (
        <Box sx={{ bgcolor: 'grey.50', py: 8 }}>
          <Container maxWidth="lg">
            <Typography variant="h4" fontWeight={700} gutterBottom>Meet Our Sellers</Typography>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              {sellers.map((seller) => (
                <Grid item xs={12} sm={6} md={3} key={seller._id}>
                  <Card sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                    <Avatar src={seller.businessLogo} sx={{ width: 64, height: 64, mx: 'auto', mb: 2, bgcolor: 'secondary.main' }}>
                      {(seller.businessName || seller.name)?.charAt(0)}
                    </Avatar>
                    <Typography variant="subtitle1" fontWeight={600}>{seller.businessName || seller.name}</Typography>
                    <Chip icon={<Verified sx={{ fontSize: 14 }} />} label="Verified" size="small" color="success" variant="outlined" sx={{ mt: 1 }} />
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Container>
        </Box>
      )}

      {/* Testimonials */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h4" fontWeight={700} textAlign="center" gutterBottom>What Our Customers Say</Typography>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          {[
            { name: 'Anita R.', text: 'Being able to trace exactly where my vegetables come from changed how I shop for good.' },
            { name: 'Rahul S.', text: 'The seller dashboard tools helped me grow my small pottery business online.' },
            { name: 'Divya K.', text: 'Fast local delivery and honest pricing — my go-to marketplace now.' },
          ].map((t, idx) => (
            <Grid item xs={12} md={4} key={idx}>
              <Card sx={{ p: 3, height: '100%' }}>
                <TrendingUp color="primary" sx={{ mb: 1 }} />
                <Typography variant="body1" sx={{ mb: 2, fontStyle: 'italic' }}>&quot;{t.text}&quot;</Typography>
                <Typography variant="subtitle2" fontWeight={600}>{t.name}</Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Newsletter */}
      <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 6 }}>
        <Container maxWidth="sm" sx={{ textAlign: 'center' }}>
          <Email sx={{ fontSize: 40, mb: 1 }} />
          <Typography variant="h5" fontWeight={700} gutterBottom>Stay Updated</Typography>
          <Typography sx={{ mb: 3, opacity: 0.9 }}>Get notified about new local sellers and seasonal produce.</Typography>
          {subscribed ? (
            <Chip label="Thanks for subscribing! 🎉" color="success" />
          ) : (
            <Box
              component="form"
              onSubmit={(e) => { e.preventDefault(); if (email) setSubscribed(true); }}
              sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}
            >
              <TextField
                size="small" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)}
                sx={{ bgcolor: 'white', borderRadius: 1, minWidth: 260 }}
              />
              <Button type="submit" variant="contained" sx={{ bgcolor: 'secondary.main' }}>Subscribe</Button>
            </Box>
          )}
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
