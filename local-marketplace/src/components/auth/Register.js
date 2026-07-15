import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import {
  Container, Paper, Box, TextField, Button, Typography, Link, Alert,
  InputAdornment, IconButton, ToggleButtonGroup, ToggleButton, Grid,
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, Person, Phone, Storefront, ShoppingBag, Business } from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [role, setRole] = useState('buyer');
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '', phone: '',
    businessName: '', businessDescription: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const { user } = await register({ ...form, role });
      if (user.role === 'seller') navigate('/seller/dashboard');
      else navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 5 }, borderRadius: 4,
            background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.4)', boxShadow: '0 12px 40px rgba(46,134,171,0.12)',
          }}
        >
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Storefront sx={{ fontSize: 44, color: 'primary.main', mb: 1 }} />
            <Typography variant="h4" fontWeight={700}>Create Your Account</Typography>
            <Typography color="text.secondary">Join the Local Marketplace community</Typography>
          </Box>

          <ToggleButtonGroup
            value={role} exclusive fullWidth
            onChange={(e, val) => val && setRole(val)}
            sx={{ mb: 3 }}
          >
            <ToggleButton value="buyer"><ShoppingBag sx={{ mr: 1 }} fontSize="small" /> I&apos;m a Buyer</ToggleButton>
            <ToggleButton value="seller"><Business sx={{ mr: 1 }} fontSize="small" /> I&apos;m a Seller</ToggleButton>
          </ToggleButtonGroup>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit}>
            <TextField
              fullWidth margin="normal" label="Full Name" name="name"
              value={form.name} onChange={handleChange} required
              InputProps={{ startAdornment: <InputAdornment position="start"><Person color="action" /></InputAdornment> }}
            />
            <TextField
              fullWidth margin="normal" label="Email" name="email" type="email"
              value={form.email} onChange={handleChange} required
              InputProps={{ startAdornment: <InputAdornment position="start"><Email color="action" /></InputAdornment> }}
            />
            <TextField
              fullWidth margin="normal" label="Phone" name="phone"
              value={form.phone} onChange={handleChange}
              InputProps={{ startAdornment: <InputAdornment position="start"><Phone color="action" /></InputAdornment> }}
            />

            {role === 'seller' && (
              <>
                <TextField
                  fullWidth margin="normal" label="Business / Shop Name" name="businessName"
                  value={form.businessName} onChange={handleChange} required
                />
                <TextField
                  fullWidth margin="normal" label="Business Description" name="businessDescription"
                  value={form.businessDescription} onChange={handleChange}
                  multiline rows={2}
                />
              </>
            )}

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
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
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth margin="normal" label="Confirm Password" name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={form.confirmPassword} onChange={handleChange} required
                />
              </Grid>
            </Grid>

            {role === 'seller' && (
              <Alert severity="info" sx={{ mt: 1 }}>
                Seller accounts require admin approval before you can list products.
              </Alert>
            )}

            <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} sx={{ py: 1.4, mt: 2 }}>
              {loading ? 'Creating account…' : 'Create Account'}
            </Button>
          </Box>

          <Typography align="center" sx={{ mt: 3 }}>
            Already have an account?{' '}
            <Link component={RouterLink} to="/login" fontWeight={600}>Sign in</Link>
          </Typography>
        </Paper>
      </motion.div>
    </Container>
  );
};

export default Register;
