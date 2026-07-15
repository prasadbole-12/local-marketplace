import React, { useState } from 'react';
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom';
import {
  Container, Paper, Box, TextField, Button, Typography, Link, Alert,
  InputAdornment, IconButton, Divider, Chip,
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, Storefront } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { user } = await login(form.email, form.password);
      const from = location.state?.from?.pathname;
      if (from) navigate(from, { replace: true });
      else if (user.role === 'seller') navigate('/seller/dashboard');
      else if (user.role === 'admin') navigate('/admin/dashboard');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    const demo = {
      buyer: { email: 'buyer@localmarket.com', password: 'Buyer@123' },
      seller: { email: 'seller@localmarket.com', password: 'Seller@123' },
      admin: { email: 'admin@localmarket.com', password: 'Admin@12345' },
    };
    setForm(demo[role]);
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            background: 'rgba(255,255,255,0.85)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.4)',
            boxShadow: '0 12px 40px rgba(46,134,171,0.12)',
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Storefront sx={{ fontSize: 44, color: 'primary.main', mb: 1 }} />
            <Typography variant="h4" fontWeight={700}>Welcome Back</Typography>
            <Typography color="text.secondary">Sign in to your Local Marketplace account</Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth margin="normal" label="Email" name="email" type="email"
              value={form.email} onChange={handleChange} required
              InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" /></InputAdornment> }}
            />
            <TextField
              fullWidth margin="normal" label="Password" name="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password} onChange={handleChange} required
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock color="action" /></InputAdornment>,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword((s) => !s)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Box sx={{ textAlign: 'right', mb: 2 }}>
              <Link component={RouterLink} to="/forgot-password" variant="body2">Forgot password?</Link>
            </Box>
            <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} sx={{ py: 1.4 }}>
              {loading ? 'Signing in…' : 'Sign In'}
            </Button>
          </Box>

          <Divider sx={{ my: 3 }}>
            <Chip label="Try demo accounts" size="small" />
          </Divider>
          <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button size="small" variant="outlined" onClick={() => fillDemo('buyer')}>Buyer</Button>
            <Button size="small" variant="outlined" onClick={() => fillDemo('seller')}>Seller</Button>
            <Button size="small" variant="outlined" onClick={() => fillDemo('admin')}>Admin</Button>
          </Box>

          <Typography align="center" sx={{ mt: 3 }}>
            Don&apos;t have an account?{' '}
            <Link component={RouterLink} to="/register" fontWeight={600}>Create one</Link>
          </Typography>
        </Paper>
      </motion.div>
    </Container>
  );
};

export default Login;
