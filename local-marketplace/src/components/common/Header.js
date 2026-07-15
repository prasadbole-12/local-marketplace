import React, { useState } from 'react';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Badge, Menu, MenuItem,
  Box, Avatar, Container, useScrollTrigger, Slide, ListItemIcon, Divider, TextField, InputAdornment,
} from '@mui/material';
import {
  ShoppingCart, Storefront, Person, ExitToApp, Dashboard, Menu as MenuIcon,
  Notifications, Favorite, QrCodeScanner, Search, ReceiptLong,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';

function HideOnScroll({ children }) {
  const trigger = useScrollTrigger();
  return (
    <Slide appear={false} direction="down" in={!trigger}>
      {children}
    </Slide>
  );
}

const Header = () => {
  const { user, logout, isAuthenticated, isBuyer, isSeller, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [mobileAnchor, setMobileAnchor] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleClose = () => {
    setAnchorEl(null);
    setMobileAnchor(null);
  };

  const handleLogout = async () => {
    await logout();
    handleClose();
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(searchTerm ? `/products?keyword=${encodeURIComponent(searchTerm)}` : '/products');
  };

  const dashboardPath = isSeller ? '/seller/dashboard' : isAdmin ? '/admin/dashboard' : '/dashboard';

  return (
    <HideOnScroll>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: 'linear-gradient(135deg, #1B5E7B 0%, #2E86AB 55%, #A23B72 130%)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ gap: 2, py: 1 }}>
            <Box
              onClick={() => navigate('/')}
              sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer', flexShrink: 0 }}
            >
              <Storefront sx={{ fontSize: 32 }} />
              <Typography variant="h6" fontWeight={700} sx={{ display: { xs: 'none', sm: 'block' } }}>
                Local Market
              </Typography>
            </Box>

            <Box
              component="form"
              onSubmit={handleSearch}
              sx={{ flexGrow: 1, display: { xs: 'none', md: 'block' }, maxWidth: 480 }}
            >
              <TextField
                fullWidth size="small" placeholder="Search fresh produce, crafts, and more…"
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                sx={{
                  bgcolor: 'rgba(255,255,255,0.15)', borderRadius: 2,
                  '& .MuiOutlinedInput-root': { color: 'white', '& fieldset': { border: 'none' } },
                  '& .MuiInputBase-input::placeholder': { color: 'rgba(255,255,255,0.8)', opacity: 1 },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: 'rgba(255,255,255,0.8)' }} />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            <Box sx={{ flexGrow: 1 }} />

            <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}>
              <Button color="inherit" onClick={() => navigate('/products')}>Shop</Button>
              <IconButton color="inherit" title="Scan a product QR" onClick={() => navigate('/scan')}>
                <QrCodeScanner />
              </IconButton>

              {isBuyer && (
                <IconButton color="inherit" onClick={() => navigate('/wishlist')} title="Wishlist">
                  <Favorite />
                </IconButton>
              )}

              <IconButton color="inherit" onClick={() => navigate('/cart')} title="Cart">
                <Badge badgeContent={cartCount} color="secondary">
                  <ShoppingCart />
                </Badge>
              </IconButton>

              {isAuthenticated && (
                <IconButton color="inherit" onClick={() => navigate('/notifications')} title="Notifications">
                  <Notifications />
                </IconButton>
              )}

              {isAuthenticated ? (
                <>
                  <IconButton color="inherit" onClick={(e) => setAnchorEl(e.currentTarget)}>
                    <Avatar sx={{ width: 34, height: 34, bgcolor: 'secondary.main' }}>
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </Avatar>
                  </IconButton>
                  <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleClose}>
                    <MenuItem disabled sx={{ opacity: '1 !important' }}>
                      <Box>
                        <Typography variant="subtitle2">{user?.name}</Typography>
                        <Typography variant="caption" color="text.secondary">{user?.role}</Typography>
                      </Box>
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={() => { handleClose(); navigate('/profile'); }}>
                      <ListItemIcon><Person fontSize="small" /></ListItemIcon> Profile
                    </MenuItem>
                    {isBuyer && (
                      <MenuItem onClick={() => { handleClose(); navigate('/orders'); }}>
                        <ListItemIcon><ReceiptLong fontSize="small" /></ListItemIcon> My Orders
                      </MenuItem>
                    )}
                    <MenuItem onClick={() => { handleClose(); navigate(dashboardPath); }}>
                      <ListItemIcon><Dashboard fontSize="small" /></ListItemIcon> Dashboard
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={handleLogout}>
                      <ListItemIcon><ExitToApp fontSize="small" /></ListItemIcon> Logout
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <Box sx={{ display: 'flex', gap: 1, ml: 1 }}>
                  <Button color="inherit" onClick={() => navigate('/login')}>Login</Button>
                  <Button variant="outlined" color="inherit" onClick={() => navigate('/register')}>Register</Button>
                </Box>
              )}
            </Box>

            <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
              <IconButton color="inherit" onClick={() => navigate('/cart')}>
                <Badge badgeContent={cartCount} color="secondary">
                  <ShoppingCart />
                </Badge>
              </IconButton>
              <IconButton color="inherit" onClick={(e) => setMobileAnchor(e.currentTarget)}>
                <MenuIcon />
              </IconButton>
              <Menu anchorEl={mobileAnchor} open={Boolean(mobileAnchor)} onClose={handleClose}>
                <MenuItem onClick={() => { handleClose(); navigate('/products'); }}>Shop</MenuItem>
                <MenuItem onClick={() => { handleClose(); navigate('/scan'); }}>Scan Product QR</MenuItem>
                {isAuthenticated ? (
                  [
                    <MenuItem key="profile" onClick={() => { handleClose(); navigate('/profile'); }}>Profile</MenuItem>,
                    <MenuItem key="orders" onClick={() => { handleClose(); navigate('/orders'); }}>My Orders</MenuItem>,
                    <MenuItem key="dash" onClick={() => { handleClose(); navigate(dashboardPath); }}>Dashboard</MenuItem>,
                    <MenuItem key="logout" onClick={handleLogout}>Logout</MenuItem>,
                  ]
                ) : (
                  [
                    <MenuItem key="login" onClick={() => { handleClose(); navigate('/login'); }}>Login</MenuItem>,
                    <MenuItem key="register" onClick={() => { handleClose(); navigate('/register'); }}>Register</MenuItem>,
                  ]
                )}
              </Menu>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>
    </HideOnScroll>
  );
};

export default Header;
