import React, { useEffect, useState } from 'react';
import { Container, Grid, Card, CardContent, Typography, Box, Avatar, Button, List, ListItem, ListItemText, Chip } from '@mui/material';
import { ShoppingBag, Favorite, LocationOn, Notifications as NotifIcon, LocalOffer } from '@mui/icons-material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { orderService } from '../services/orderService';
import { wishlistService } from '../services/wishlistService';
import { notificationService } from '../services/notificationService';

const StatCard = ({ icon, label, value, to }) => (
  <Card component={RouterLink} to={to} sx={{ textDecoration: 'none', height: '100%', display: 'block' }}>
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Avatar sx={{ bgcolor: 'primary.light' }}>{icon}</Avatar>
      <Box>
        <Typography variant="h5" fontWeight={700}>{value}</Typography>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
      </Box>
    </CardContent>
  </Card>
);

const BuyerDashboard = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [notifCount, setNotifCount] = useState(0);

  useEffect(() => {
    orderService.getMyOrders().then(setOrders).catch(() => {});
    wishlistService.getWishlist().then((w) => setWishlistCount(w.length)).catch(() => {});
    notificationService.getNotifications().then((res) => setNotifCount(res.meta?.unreadCount || 0)).catch(() => {});
  }, []);

  const recentOrders = orders.slice(0, 5);

  return (
    <Container maxWidth="lg" sx={{ py: 5 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>Welcome back, {user?.name?.split(' ')[0]} 👋</Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>Here&apos;s what&apos;s happening with your account.</Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<ShoppingBag />} label="Total Orders" value={orders.length} to="/orders" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<Favorite />} label="Wishlist Items" value={wishlistCount} to="/wishlist" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<LocationOn />} label="Saved Addresses" value={user?.addresses?.length || 0} to="/profile" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard icon={<NotifIcon />} label="Unread Alerts" value={notifCount} to="/notifications" />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="h6">Recent Orders</Typography>
                <Button component={RouterLink} to="/orders" size="small">View All</Button>
              </Box>
              {recentOrders.length === 0 ? (
                <Typography color="text.secondary">You haven&apos;t placed any orders yet.</Typography>
              ) : (
                <List>
                  {recentOrders.map((o) => (
                    <ListItem
                      key={o._id} divider
                      secondaryAction={<Chip size="small" label={o.orderStatus} color={o.orderStatus === 'Delivered' ? 'success' : 'primary'} />}
                    >
                      <ListItemText
                        primary={`Order #${o._id.slice(-8).toUpperCase()} — ₹${o.totalPrice}`}
                        secondary={new Date(o.createdAt).toLocaleDateString()}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Quick Links</Typography>
              <List>
                <ListItem button component={RouterLink} to="/products"><ListItemText primary="Continue Shopping" /></ListItem>
                <ListItem button component={RouterLink} to="/cart"><ListItemText primary="View Cart" /></ListItem>
                <ListItem button component={RouterLink} to="/wishlist"><ListItemText primary="My Wishlist" /></ListItem>
                <ListItem button component={RouterLink} to="/profile"><ListItemText primary="Edit Profile & Addresses" /></ListItem>
              </List>
              <Chip icon={<LocalOffer />} label="Try coupon codes: WELCOME10, FLAT50, LOCAL20" variant="outlined" sx={{ mt: 1 }} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default BuyerDashboard;
