import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Box, Typography, Button } from '@mui/material';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) return null;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && roles.length > 0 && !roles.includes(user?.role)) {
    return (
      <Box sx={{ textAlign: 'center', py: 10 }}>
        <Typography variant="h4" gutterBottom>Access Restricted</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          This page is only available to {roles.join(' / ')} accounts.
        </Typography>
        <Button variant="contained" href="/">Go Home</Button>
      </Box>
    );
  }

  return children;
};

export default ProtectedRoute;
