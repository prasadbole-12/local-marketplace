import React, { useState } from 'react';
import { Container, Card, CardContent, Typography, TextField, Button, Box, Alert } from '@mui/material';
import { QrCodeScanner } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const extractProductId = (raw) => {
  if (!raw) return null;
  const trimmed = raw.trim();
  // If it's a full journey URL, pull out the id
  const match = trimmed.match(/journey\/([a-fA-F0-9]{24})/);
  if (match) return match[1];
  // If it's a bare Mongo ObjectId
  if (/^[a-fA-F0-9]{24}$/.test(trimmed)) return trimmed;
  return null;
};

const ScanEntry = () => {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const id = extractProductId(value);
    if (!id) {
      setError('Enter a valid product QR link or product ID.');
      return;
    }
    navigate(`/journey/${id}`);
  };

  return (
    <Container maxWidth="sm" sx={{ py: 8 }}>
      <Card sx={{ p: 4, textAlign: 'center' }}>
        <CardContent>
          <QrCodeScanner sx={{ fontSize: 56, color: 'primary.main', mb: 2 }} />
          <Typography variant="h5" fontWeight={700} gutterBottom>Scan a Product QR Code</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Use your phone camera's QR scanner app to scan the code on the product packaging —
            it will open the journey page directly. You can also paste the scanned link or
            product ID below.
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', gap: 1 }}>
            <TextField
              fullWidth size="small" placeholder="Paste journey link or product ID"
              value={value} onChange={(e) => setValue(e.target.value)}
            />
            <Button type="submit" variant="contained">Go</Button>
          </Box>
          <Button sx={{ mt: 3 }} onClick={() => navigate('/products')}>Or Browse All Products</Button>
        </CardContent>
      </Card>
    </Container>
  );
};

export default ScanEntry;
