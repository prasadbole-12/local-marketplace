import React, { useState } from 'react';
import {
  Container, Card, CardContent, Typography, TextField, Button, Box, Avatar, Grid, Alert,
  Tabs, Tab, List, ListItem, ListItemText, IconButton, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import { Edit, Save, Delete, Add, LockReset } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';

const emptyAddress = { label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India' };

const UserProfile = () => {
  const { user, refreshUser, isSeller } = useAuth();
  const [tab, setTab] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '', phone: user?.phone || '',
    businessName: user?.businessName || '', businessDescription: user?.businessDescription || '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [addressDialog, setAddressDialog] = useState(false);
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [editingAddressId, setEditingAddressId] = useState(null);

  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const handleSaveProfile = async () => {
    setError(''); setMessage('');
    try {
      const formData = new FormData();
      Object.entries(profileForm).forEach(([k, v]) => formData.append(k, v));
      await userService.updateProfile(formData);
      await refreshUser();
      setIsEditing(false);
      setMessage('Profile updated successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update profile');
    }
  };

  const openAddAddress = () => {
    setAddressForm(emptyAddress);
    setEditingAddressId(null);
    setAddressDialog(true);
  };

  const openEditAddress = (addr) => {
    setAddressForm(addr);
    setEditingAddressId(addr._id);
    setAddressDialog(true);
  };

  const handleSaveAddress = async () => {
    if (editingAddressId) {
      await userService.updateAddress(editingAddressId, addressForm);
    } else {
      await userService.addAddress(addressForm);
    }
    await refreshUser();
    setAddressDialog(false);
  };

  const handleDeleteAddress = async (id) => {
    await userService.deleteAddress(id);
    await refreshUser();
  };

  const handleChangePassword = async () => {
    setError(''); setMessage('');
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError('New passwords do not match'); return;
    }
    try {
      await userService.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setMessage('Password changed successfully');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not change password');
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Avatar src={user?.avatar || user?.businessLogo} sx={{ width: 72, height: 72, bgcolor: 'primary.main', fontSize: '2rem' }}>
          {user?.name?.charAt(0).toUpperCase()}
        </Avatar>
        <Box>
          <Typography variant="h5" fontWeight={700}>{user?.name}</Typography>
          <Chip label={user?.role} size="small" sx={{ mt: 0.5, textTransform: 'capitalize' }} />
        </Box>
      </Box>

      {message && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setMessage('')}>{message}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="Profile" />
        <Tab label="Addresses" />
        <Tab label="Security" />
      </Tabs>

      {tab === 0 && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Personal Information</Typography>
              {!isEditing ? (
                <Button startIcon={<Edit />} onClick={() => setIsEditing(true)}>Edit</Button>
              ) : (
                <Button startIcon={<Save />} variant="contained" onClick={handleSaveProfile}>Save</Button>
              )}
            </Box>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Full Name" value={profileForm.name} disabled={!isEditing}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Email" value={user?.email || ''} disabled />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Phone" value={profileForm.phone} disabled={!isEditing}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
              </Grid>
              {isSeller && (
                <>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Business Name" value={profileForm.businessName} disabled={!isEditing}
                      onChange={(e) => setProfileForm({ ...profileForm, businessName: e.target.value })} />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth label="Business Description" multiline rows={3} value={profileForm.businessDescription} disabled={!isEditing}
                      onChange={(e) => setProfileForm({ ...profileForm, businessDescription: e.target.value })} />
                  </Grid>
                </>
              )}
            </Grid>
          </CardContent>
        </Card>
      )}

      {tab === 1 && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Saved Addresses</Typography>
              <Button startIcon={<Add />} onClick={openAddAddress}>Add Address</Button>
            </Box>
            <List>
              {(user?.addresses || []).map((addr) => (
                <ListItem
                  key={addr._id} divider
                  secondaryAction={
                    <>
                      <IconButton onClick={() => openEditAddress(addr)}><Edit fontSize="small" /></IconButton>
                      <IconButton onClick={() => handleDeleteAddress(addr._id)}><Delete fontSize="small" /></IconButton>
                    </>
                  }
                >
                  <ListItemText
                    primary={<>{addr.label} {addr.isDefault && <Chip size="small" label="Default" sx={{ ml: 1 }} />}</>}
                    secondary={`${addr.fullName}, ${addr.line1}, ${addr.city}, ${addr.state} - ${addr.postalCode}`}
                  />
                </ListItem>
              ))}
              {(!user?.addresses || user.addresses.length === 0) && (
                <Typography color="text.secondary">No addresses saved yet.</Typography>
              )}
            </List>
          </CardContent>
        </Card>
      )}

      {tab === 2 && (
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <LockReset color="primary" />
              <Typography variant="h6">Change Password</Typography>
            </Box>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField fullWidth type="password" label="Current Password" value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="password" label="New Password" value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="password" label="Confirm New Password" value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} />
              </Grid>
            </Grid>
            <Button variant="contained" sx={{ mt: 2 }} onClick={handleChangePassword}>Update Password</Button>
          </CardContent>
        </Card>
      )}

      <Dialog open={addressDialog} onClose={() => setAddressDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingAddressId ? 'Edit Address' : 'Add Address'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={6}><TextField fullWidth label="Label" value={addressForm.label} onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })} /></Grid>
            <Grid item xs={6}><TextField fullWidth label="Full Name" value={addressForm.fullName} onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })} /></Grid>
            <Grid item xs={6}><TextField fullWidth label="Phone" value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Address Line 1" value={addressForm.line1} onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Address Line 2" value={addressForm.line2} onChange={(e) => setAddressForm({ ...addressForm, line2: e.target.value })} /></Grid>
            <Grid item xs={4}><TextField fullWidth label="City" value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} /></Grid>
            <Grid item xs={4}><TextField fullWidth label="State" value={addressForm.state} onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })} /></Grid>
            <Grid item xs={4}><TextField fullWidth label="Postal Code" value={addressForm.postalCode} onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddressDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveAddress}>Save</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default UserProfile;
