import React from 'react';
import {
  Container,
  Typography,
  Button,
  Box,
  Paper,
  Grid,
  Fade,
  Chip,
  Card,
  CardContent
} from '@mui/material';
import { 
  Home, 
  ArrowBack, 
  SentimentDissatisfied,
  Store,
  LocalShipping,
  QrCodeScanner,
  ContactSupport
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

const NotFound = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Randomized fun 404 messages with Local Market theme
  const errorMessages = [
    "Looks like this page went on a local coffee break! ☕",
    "This product must be from a different local market! 🛒",
    "Even our best local scouts couldn't find this page! 🗺️",
    "This page must be at the farmers' market instead! 🌽",
    "We searched every local shop, but this page is playing hide and seek! 🕵️‍♂️",
    "This page must have joined another community marketplace! 🏪",
    "Our local delivery driver took a wrong turn with this page! 🚚",
    "This page is more exclusive than artisan sourdough! 🍞"
  ];

  const randomMessage = errorMessages[Math.floor(Math.random() * errorMessages.length)];

  // Quick links tailored for Local Market
  const quickLinks = [
    { path: '/', label: 'Home Page', icon: <Home />, description: 'Back to main marketplace' },
    { path: '/products', label: 'Browse Products', icon: <Store />, description: 'Discover local goods' },
    { path: '/seller', label: 'Seller Dashboard', icon: <LocalShipping />, description: 'Manage your products' },
    { path: '/cart', label: 'Shopping Cart', icon: <QrCodeScanner />, description: 'Review your items' },
  ];

  // Local Market stats to engage users
  const marketStats = [
    { number: '500+', label: 'Local Sellers' },
    { number: '10K+', label: 'Products' },
    { number: '50K+', label: 'Happy Customers' },
    { number: '98%', label: 'Satisfaction Rate' }
  ];

  // Popular product categories for discovery
  const popularCategories = [
    { name: 'Organic Food', path: '/products?category=Food' },
    { name: 'Handmade Crafts', path: '/products?category=Handmade' },
    { name: 'Local Art', path: '/products?category=Art' },
    { name: 'Fresh Produce', path: '/products?category=Produce' }
  ];

  return (
    <Fade in={true} timeout={800}>
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Grid container spacing={4} alignItems="center">
          {/* Left Side - Main Error Content */}
          <Grid item xs={12} md={6}>
            <Box sx={{ textAlign: { xs: 'center', md: 'left' } }}>
              {/* Error Code with Animation */}
              <Box sx={{ position: 'relative', mb: 3 }}>
                <Typography
                  variant="h1"
                  component="h1"
                  sx={{
                    fontSize: { xs: '6rem', md: '8rem' },
                    fontWeight: 'bold',
                    background: 'linear-gradient(135deg, #2E86AB 0%, #A23B72 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    opacity: 0.9
                  }}
                >
                  404
                </Typography>
                <Box
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '80%',
                    height: '3px',
                    background: 'linear-gradient(90deg, transparent, #2E86AB, #A23B72, transparent)',
                    animation: 'shimmer 3s infinite',
                    '@keyframes shimmer': {
                      '0%': { transform: 'translate(-50%, -50%) translateX(-100%)' },
                      '100%': { transform: 'translate(-50%, -50%) translateX(100%)' },
                    }
                  }}
                />
              </Box>
              
              {/* Main Message */}
              <Typography 
                variant="h4" 
                gutterBottom 
                sx={{ 
                  fontWeight: 'bold',
                  mb: 2,
                  color: 'text.primary'
                }}
              >
                Oops! Page Not Found in Our Local Market
              </Typography>
              
              {/* Fun Random Message */}
              <Typography 
                variant="h6" 
                color="primary" 
                sx={{ 
                  mb: 3,
                  fontStyle: 'italic',
                  fontWeight: '500'
                }}
              >
                {randomMessage}
              </Typography>

              {/* Technical Details */}
              <Paper 
                sx={{ 
                  p: 2, 
                  mb: 3,
                  bgcolor: 'grey.50',
                  border: '1px solid',
                  borderColor: 'grey.200'
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  <strong>Path attempted:</strong> <code>{location.pathname}</code>
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                  This page might have been moved, deleted, or you might have entered an incorrect URL.
                </Typography>
              </Paper>

              {/* Primary Action Buttons */}
              <Box sx={{ 
                display: 'flex', 
                gap: 2, 
                justifyContent: { xs: 'center', md: 'flex-start' }, 
                flexWrap: 'wrap',
                mb: 4
              }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<Home />}
                  onClick={() => navigate('/')}
                  sx={{
                    px: 4,
                    py: 1.5,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #2E86AB, #1B5E7B)'
                  }}
                >
                  Back to Local Market
                </Button>
                
                <Button
                  variant="outlined"
                  size="large"
                  startIcon={<ArrowBack />}
                  onClick={() => navigate(-1)}
                  sx={{
                    px: 4,
                    py: 1.5,
                    borderRadius: 2
                  }}
                >
                  Go Back
                </Button>
              </Box>

              {/* Report Issue Section */}
              <Paper 
                sx={{ 
                  p: 2, 
                  bgcolor: 'warning.light',
                  color: 'warning.dark',
                  display: 'inline-block'
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <ContactSupport fontSize="small" />
                  <Typography variant="body2">
                    Think this is a mistake?{' '}
                    <Button 
                      variant="text" 
                      size="small"
                      onClick={() => navigate('/contact')}
                      sx={{ 
                        textTransform: 'none',
                        color: 'warning.dark',
                        fontWeight: 'bold'
                      }}
                    >
                      Report an issue
                    </Button>
                  </Typography>
                </Box>
              </Paper>
            </Box>
          </Grid>

          {/* Right Side - Quick Links & Discovery */}
          <Grid item xs={12} md={6}>
            <Box sx={{ textAlign: 'center' }}>
              {/* Animated Icon */}
              <Box
                sx={{
                  fontSize: '8rem',
                  color: 'primary.main',
                  mb: 3,
                  animation: 'bounce 2s infinite',
                  '@keyframes bounce': {
                    '0%, 100%': {
                      transform: 'translateY(0)',
                    },
                    '50%': {
                      transform: 'translateY(-15px)',
                    },
                  }
                }}
              >
                <SentimentDissatisfied fontSize="inherit" />
              </Box>

              {/* Quick Links Card */}
              <Card 
                sx={{ 
                  mb: 3,
                  borderRadius: 3,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    Quick Navigation
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {quickLinks.map((link) => (
                      <Button
                        key={link.path}
                        variant="outlined"
                        startIcon={link.icon}
                        onClick={() => navigate(link.path)}
                        sx={{
                          justifyContent: 'flex-start',
                          textTransform: 'none',
                          py: 1.5,
                          px: 2,
                          borderRadius: 2,
                          borderColor: 'grey.300',
                          '&:hover': {
                            borderColor: 'primary.main',
                            bgcolor: 'primary.light',
                            color: 'primary.main'
                          }
                        }}
                      >
                        <Box sx={{ textAlign: 'left' }}>
                          <Typography variant="body2" fontWeight="bold">
                            {link.label}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {link.description}
                          </Typography>
                        </Box>
                      </Button>
                    ))}
                  </Box>
                </CardContent>
              </Card>

              {/* Popular Categories */}
              <Paper 
                sx={{ 
                  p: 3, 
                  bgcolor: 'info.light', 
                  color: 'info.dark',
                  textAlign: 'left',
                  borderRadius: 3
                }}
              >
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold' }}>
                  🔍 Popular Categories
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                  {popularCategories.map((category) => (
                    <Chip
                      key={category.name}
                      label={category.name}
                      variant="outlined"
                      size="small"
                      onClick={() => navigate(category.path)}
                      sx={{
                        cursor: 'pointer',
                        '&:hover': {
                          bgcolor: 'info.main',
                          color: 'white'
                        }
                      }}
                    />
                  ))}
                </Box>
                <Typography variant="caption">
                  Discover amazing local products in these popular categories
                </Typography>
              </Paper>
            </Box>
          </Grid>
        </Grid>

        {/* Local Market Stats Section */}
        <Box sx={{ mt: 6, textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
            While You're Here in Our Local Market...
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600, mx: 'auto' }}>
            Discover why thousands of customers choose Local Market for their shopping needs
          </Typography>
          
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {marketStats.map((stat, index) => (
              <Grid item xs={6} md={3} key={index}>
                <Card 
                  sx={{ 
                    textAlign: 'center',
                    p: 2,
                    borderRadius: 3,
                    background: 'linear-gradient(135deg, #f8f9fa, #e9ecef)'
                  }}
                >
                  <Typography variant="h4" fontWeight="bold" color="primary.main">
                    {stat.number}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Final CTA */}
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/products')}
            sx={{
              px: 6,
              py: 2,
              borderRadius: 3,
              background: 'linear-gradient(135deg, #2E86AB, #A23B72)',
              fontSize: '1.1rem',
              fontWeight: 'bold',
              boxShadow: '0 4px 15px rgba(46, 134, 171, 0.3)',
              '&:hover': {
                boxShadow: '0 6px 20px rgba(46, 134, 171, 0.4)',
                transform: 'translateY(-2px)'
              },
              transition: 'all 0.3s ease'
            }}
          >
            🛍️ Explore Local Products Now
          </Button>
        </Box>

        {/* Search Tips */}
        <Paper 
          sx={{ 
            mt: 6, 
            p: 4, 
            bgcolor: 'success.light',
            color: 'success.dark',
            borderRadius: 3,
            textAlign: 'center'
          }}
        >
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
            💡 Local Market Search Tips
          </Typography>
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                • Check for typos in the URL
              </Typography>
              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                • Use our search bar to find products
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                • Browse by categories and filters
              </Typography>
              <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                • Contact support for personalized help
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Fade>
  );
};

export default NotFound;