import React from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Avatar,
  Paper
} from '@mui/material';

// ✅ Fixed imports here
import StoreIcon from '@mui/icons-material/Store';
import GroupsIcon from '@mui/icons-material/Groups';
import NatureIcon from '@mui/icons-material/Nature';   // ✅ Replaced Eco
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

const About = () => {
  const teamMembers = [
    {
      name: 'Sarah Johnson',
      role: 'Founder & CEO',
      description: 'Passionate about connecting local businesses with their communities.',
      avatar: 'SJ'
    },
    {
      name: 'Mike Chen',
      role: 'Head of Technology',
      description: 'Building the future of local e-commerce with innovative solutions.',
      avatar: 'MC'
    },
    {
      name: 'Maria Garcia',
      role: 'Community Manager',
      description: 'Dedicated to supporting our local sellers and buyers.',
      avatar: 'MG'
    }
  ];

  // ✅ Updated icons here
  const values = [
    {
      icon: <StoreIcon sx={{ fontSize: 48 }} />,
      title: 'Support Local',
      description: 'We believe in strengthening local economies and helping small businesses thrive.'
    },
    {
      icon: <GroupsIcon sx={{ fontSize: 48 }} />,
      title: 'Community First',
      description: 'Building connections between neighbors and local entrepreneurs.'
    },
    {
      icon: <NatureIcon sx={{ fontSize: 48 }} />, // ✅ Replaced Eco
      title: 'Sustainability',
      description: 'Promoting eco-friendly practices and reducing carbon footprint through local commerce.'
    },
    {
      icon: <LocalShippingIcon sx={{ fontSize: 48 }} />,
      title: 'Convenience',
      description: 'Making it easy to discover and purchase from local businesses.'
    }
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 8 }}>
      {/* Hero Section */}
      <Box textAlign="center" sx={{ mb: 8 }}>
        <Typography variant="h2" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          About Local Market
        </Typography>
        <Typography variant="h5" color="text.secondary" sx={{ maxWidth: 800, mx: 'auto' }}>
          We're on a mission to revolutionize local commerce by connecting communities with their neighborhood businesses.
        </Typography>
      </Box>

      {/* Our Story */}
      <Box sx={{ mb: 8 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
              Our Story
            </Typography>
            <Typography variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
              Local Market was born from a simple idea: what if we could make shopping local 
              as easy as shopping online? Founded in 2024, our platform bridges the gap between 
              traditional local businesses and modern digital convenience.
            </Typography>
            <Typography variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
              We've created a space where local artisans, farmers, and small business owners 
              can reach their community directly, while customers can discover unique products 
              right in their neighborhood.
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper
              sx={{
                height: 300,
                bgcolor: 'primary.main',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
              }}
            >
              <Typography variant="h4" fontWeight="bold">
                Local Market
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </Box>

      {/* Our Values */}
      <Box sx={{ mb: 8 }}>
        <Typography variant="h4" textAlign="center" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
          Our Values
        </Typography>
        <Grid container spacing={4}>
          {values.map((value, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card className="hover-lift" sx={{ height: '100%' }}>
                <CardContent sx={{ textAlign: 'center', p: 4 }}>
                  <Box sx={{ color: 'primary.main', mb: 2 }}>
                    {value.icon}
                  </Box>
                  <Typography variant="h6" gutterBottom>
                    {value.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {value.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Team Section */}
      <Box>
        <Typography variant="h4" textAlign="center" gutterBottom sx={{ fontWeight: 'bold', mb: 4 }}>
          Meet Our Team
        </Typography>
        <Grid container spacing={4}>
          {teamMembers.map((member, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card className="hover-lift" sx={{ height: '100%' }}>
                <CardContent sx={{ textAlign: 'center', p: 4 }}>
                  <Avatar
                    sx={{
                      width: 80,
                      height: 80,
                      bgcolor: 'primary.main',
                      fontSize: '1.5rem',
                      mx: 'auto',
                      mb: 2
                    }}
                  >
                    {member.avatar}
                  </Avatar>
                  <Typography variant="h6" gutterBottom>
                    {member.name}
                  </Typography>
                  <Typography variant="subtitle1" color="primary" gutterBottom>
                    {member.role}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {member.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Stats Section */}
      <Box sx={{ mt: 8, p: 6, bgcolor: 'primary.main', borderRadius: 4, color: 'white' }}>
        <Grid container spacing={4} textAlign="center">
          <Grid item xs={6} md={3}>
            <Typography variant="h3" fontWeight="bold">
              500+
            </Typography>
            <Typography variant="h6">Local Sellers</Typography>
          </Grid>
          <Grid item xs={6} md={3}>
            <Typography variant="h3" fontWeight="bold">
              10K+
            </Typography>
            <Typography variant="h6">Products</Typography>
          </Grid>
          <Grid item xs={6} md={3}>
            <Typography variant="h3" fontWeight="bold">
              50K+
            </Typography>
            <Typography variant="h6">Customers</Typography>
          </Grid>
          <Grid item xs={6} md={3}>
            <Typography variant="h3" fontWeight="bold">
              98%
            </Typography>
            <Typography variant="h6">Satisfaction</Typography>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default About;
