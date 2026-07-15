import React, { useEffect, useState, useCallback } from 'react';
import {
  Container, Grid, Card, CardContent, Typography, Box, Tabs, Tab, Table, TableHead, TableRow,
  TableCell, TableBody, Chip, Button, Avatar,
} from '@mui/material';
import {
  People, Storefront, Inventory2, AttachMoney, PendingActions,
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { adminService } from '../../services/adminService';

const StatCard = ({ icon, label, value, color = 'primary' }) => (
  <Card>
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Avatar sx={{ bgcolor: `${color}.light`, color: `${color}.dark` }}>{icon}</Avatar>
      <Box>
        <Typography variant="h5" fontWeight={700}>{value}</Typography>
        <Typography variant="body2" color="text.secondary">{label}</Typography>
      </Box>
    </CardContent>
  </Card>
);

const AdminDashboard = () => {
  const [tab, setTab] = useState(0);
  const [stats, setStats] = useState(null);
  const [sellers, setSellers] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const loadAll = useCallback(async () => {
    const [statsData, sellersData, buyersData, productsData, ordersData] = await Promise.all([
      adminService.getPlatformStats().catch(() => null),
      adminService.getSellers().catch(() => []),
      adminService.getBuyers().catch(() => []),
      adminService.getAllProducts().catch(() => []),
      adminService.getAllOrders().catch(() => []),
    ]);
    setStats(statsData);
    setSellers(sellersData);
    setBuyers(buyersData);
    setProducts(productsData);
    setOrders(ordersData);
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleApprove = async (id) => {
    await adminService.approveSeller(id);
    loadAll();
  };

  const handleToggleBlock = async (id) => {
    await adminService.toggleBlockUser(id);
    loadAll();
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>Admin Panel</Typography>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3 }} variant="scrollable">
        <Tab label="Overview" />
        <Tab label="Sellers" />
        <Tab label="Buyers" />
        <Tab label="Products" />
        <Tab label="Orders" />
      </Tabs>

      {tab === 0 && stats && (
        <>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={2.4}><StatCard icon={<People />} label="Buyers" value={stats.buyerCount} /></Grid>
            <Grid item xs={12} sm={6} md={2.4}><StatCard icon={<Storefront />} label="Sellers" value={stats.sellerCount} color="secondary" /></Grid>
            <Grid item xs={12} sm={6} md={2.4}><StatCard icon={<PendingActions />} label="Pending Approval" value={stats.pendingSellers} color="warning" /></Grid>
            <Grid item xs={12} sm={6} md={2.4}><StatCard icon={<Inventory2 />} label="Products" value={stats.productCount} color="info" /></Grid>
            <Grid item xs={12} sm={6} md={2.4}><StatCard icon={<AttachMoney />} label="Revenue" value={`₹${stats.platformRevenue.toFixed(0)}`} color="success" /></Grid>
          </Grid>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>Platform Revenue by Month</Typography>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={stats.monthlyRevenueChart}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="total" fill="#A23B72" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </>
      )}

      {tab === 1 && (
        <Card>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Business</TableCell><TableCell>Owner</TableCell><TableCell>Email</TableCell>
                <TableCell>Status</TableCell><TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sellers.map((s) => (
                <TableRow key={s._id}>
                  <TableCell>{s.businessName || '—'}</TableCell>
                  <TableCell>{s.name}</TableCell>
                  <TableCell>{s.email}</TableCell>
                  <TableCell>
                    <Chip size="small" label={s.isBlocked ? 'Blocked' : s.isApproved ? 'Approved' : 'Pending'} color={s.isBlocked ? 'error' : s.isApproved ? 'success' : 'warning'} />
                  </TableCell>
                  <TableCell align="right">
                    {!s.isApproved && !s.isBlocked && <Button size="small" onClick={() => handleApprove(s._id)}>Approve</Button>}
                    <Button size="small" color={s.isBlocked ? 'success' : 'error'} onClick={() => handleToggleBlock(s._id)}>
                      {s.isBlocked ? 'Unblock' : 'Block'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {tab === 2 && (
        <Card>
          <Table>
            <TableHead>
              <TableRow><TableCell>Name</TableCell><TableCell>Email</TableCell><TableCell>Status</TableCell><TableCell align="right">Actions</TableCell></TableRow>
            </TableHead>
            <TableBody>
              {buyers.map((b) => (
                <TableRow key={b._id}>
                  <TableCell>{b.name}</TableCell>
                  <TableCell>{b.email}</TableCell>
                  <TableCell><Chip size="small" label={b.isBlocked ? 'Blocked' : 'Active'} color={b.isBlocked ? 'error' : 'success'} /></TableCell>
                  <TableCell align="right">
                    <Button size="small" color={b.isBlocked ? 'success' : 'error'} onClick={() => handleToggleBlock(b._id)}>
                      {b.isBlocked ? 'Unblock' : 'Block'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {tab === 3 && (
        <Card>
          <Table>
            <TableHead>
              <TableRow><TableCell>Product</TableCell><TableCell>Seller</TableCell><TableCell>Category</TableCell><TableCell>Price</TableCell><TableCell>Stock</TableCell></TableRow>
            </TableHead>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p._id}>
                  <TableCell>{p.name}</TableCell>
                  <TableCell>{p.seller?.businessName || p.seller?.name}</TableCell>
                  <TableCell>{p.category?.name}</TableCell>
                  <TableCell>₹{p.price}</TableCell>
                  <TableCell>{p.stock}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {tab === 4 && (
        <Card>
          <Table>
            <TableHead>
              <TableRow><TableCell>Order</TableCell><TableCell>Buyer</TableCell><TableCell>Total</TableCell><TableCell>Status</TableCell></TableRow>
            </TableHead>
            <TableBody>
              {orders.map((o) => (
                <TableRow key={o._id}>
                  <TableCell>#{o._id.slice(-8).toUpperCase()}</TableCell>
                  <TableCell>{o.user?.name}</TableCell>
                  <TableCell>₹{o.totalPrice.toFixed(2)}</TableCell>
                  <TableCell><Chip size="small" label={o.orderStatus} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </Container>
  );
};

export default AdminDashboard;
