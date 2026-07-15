import React, { useState } from 'react';
import { Container, Paper, Box, TextField, Button, Typography, Alert } from '@mui/material';
import { LockReset } from '@mui/icons-material';
import { authService } from '../services/authService';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      setMessage('If an account exists with that email, password reset instructions have been generated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center' }}>
        <LockReset sx={{ fontSize: 44, color: 'primary.main', mb: 1 }} />
        <Typography variant="h5" fontWeight={700} gutterBottom>Forgot Password</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Enter your account email and we&apos;ll generate a password reset link.
        </Typography>
        {message && <Alert severity="success" sx={{ mb: 2, textAlign: 'left' }}>{message}</Alert>}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Box component="form" onSubmit={handleSubmit}>
          <TextField fullWidth label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required sx={{ mb: 2 }} />
          <Button type="submit" fullWidth variant="contained" disabled={loading}>
            {loading ? 'Sending…' : 'Send Reset Instructions'}
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default ForgotPassword;
