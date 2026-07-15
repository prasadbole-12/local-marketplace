import React, { useEffect, useState, useCallback } from 'react';
import {
  Container, Grid, Card, CardContent, Typography, Box, Tabs, Tab, Button, Table, TableHead,
  TableRow, TableCell, TableBody, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Avatar, Alert, Fab, Select, FormControl,
} from '@mui/material';
import {
  Add, Edit, Delete, Inventory2, AttachMoney, ShoppingBag, Star, Warning, QrCode2, Timeline,
} from '@mui/icons-material';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { sellerService } from '../../services/sellerService';
import { productService, categoryService } from '../../services/productService';
import { orderService } from '../../services/orderService';
import { journeyService } from '../../services/journeyService';
import { useAuth } from '../../context/AuthContext';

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

const emptyProduct = {
  name: '', description: '', category: '', price: '', discountPrice: '', stock: '', unit: 'piece', location: '', tags: '',
};

const JOURNEY_STAGES = ['Harvested', 'Quality Checking', 'Cleaning', 'Packing', 'Transportation', 'Warehouse', 'Local Shop', 'Out For Delivery', 'Delivered'];

const SellerDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);

  const [productDialog, setProductDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [imageFiles, setImageFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [journeyDialog, setJourneyDialog] = useState(null); // product being edited
  const [journeySteps, setJourneySteps] = useState([]);
  const [stepForm, setStepForm] = useState({ stage: 'Harvested', title: '', description: '', location: '' });

  const loadAll = useCallback(async () => {
    const [statsData, productsData, categoriesData, ordersData, customersData] = await Promise.all([
      sellerService.getDashboardStats().catch(() => null),
      sellerService.getMyProducts().catch(() => []),
      categoryService.getCategories().catch(() => []),
      orderService.getSellerOrders().catch(() => []),
      sellerService.getMyCustomers().catch(() => []),
    ]);
    setStats(statsData);
    setProducts(productsData);
    setCategories(categoriesData);
    setOrders(ordersData);
    setCustomers(customersData);
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  if (!user?.isApproved) {
    return (
      <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
        <Alert severity="warning">
          Your seller account is pending admin approval. You&apos;ll be able to list products once approved.
        </Alert>
      </Container>
    );
  }

  const openNewProduct = () => {
    setEditingProduct(null);
    setProductForm(emptyProduct);
    setImageFiles([]);
    setError('');
    setProductDialog(true);
  };

  const openEditProduct = (p) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name, description: p.description, category: p.category?._id || p.category,
      price: p.price, discountPrice: p.discountPrice, stock: p.stock, unit: p.unit,
      location: p.location, tags: (p.tags || []).join(', '),
    });
    setImageFiles([]);
    setError('');
    setProductDialog(true);
  };

  const handleSaveProduct = async () => {
    setSaving(true);
    setError('');
    try {
      const formData = new FormData();
      Object.entries(productForm).forEach(([k, v]) => formData.append(k, v));
      imageFiles.forEach((f) => formData.append('images', f));

      if (editingProduct) {
        await productService.updateProduct(editingProduct._id, formData);
      } else {
        await productService.createProduct(formData);
      }
      setProductDialog(false);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    await productService.deleteProduct(id);
    loadAll();
  };

  const openJourneyDialog = async (product) => {
    setJourneyDialog(product);
    try {
      const journey = await journeyService.getJourney(product._id);
      setJourneySteps(journey.steps || []);
    } catch {
      setJourneySteps([]);
    }
  };

  const handleAddStep = async () => {
    if (!stepForm.title) return;
    const formData = new FormData();
    Object.entries(stepForm).forEach(([k, v]) => formData.append(k, v));
    const journey = await journeyService.addStep(journeyDialog._id, formData);
    setJourneySteps(journey.steps);
    setStepForm({ stage: 'Harvested', title: '', description: '', location: '' });
  };

  const handleOrderStatusChange = async (orderId, status) => {
    await orderService.updateOrderStatus(orderId, status);
    loadAll();
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Seller Dashboard — {user?.businessName || user?.name}
      </Typography>

      <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="Overview" />
        <Tab label="Products" />
        <Tab label="Orders" />
        <Tab label="Customers" />
      </Tabs>

      {tab === 0 && stats && (
        <>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}><StatCard icon={<Inventory2 />} label="Products" value={stats.productCount} /></Grid>
            <Grid item xs={12} sm={6} md={3}><StatCard icon={<ShoppingBag />} label="Orders" value={stats.totalOrders} color="secondary" /></Grid>
            <Grid item xs={12} sm={6} md={3}><StatCard icon={<AttachMoney />} label="Revenue" value={`₹${stats.totalRevenue.toFixed(0)}`} color="success" /></Grid>
            <Grid item xs={12} sm={6} md={3}><StatCard icon={<Star />} label="Reviews" value={stats.reviewCount} color="warning" /></Grid>
          </Grid>

          <Grid container spacing={3}>
            <Grid item xs={12} md={7}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Monthly Sales</Typography>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={stats.monthlySalesChart}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="total" fill="#2E86AB" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={5}>
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>Top Products</Typography>
                  {stats.topProducts.length === 0 ? (
                    <Typography color="text.secondary">No sales yet</Typography>
                  ) : stats.topProducts.map((p, i) => (
                    <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5 }}>
                      <Typography variant="body2">{p.name}</Typography>
                      <Typography variant="body2" fontWeight={600}>{p.unitsSold} sold</Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
              <Card sx={{ bgcolor: stats.lowStockProducts.length ? 'warning.light' : undefined }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Warning color="warning" />
                    <Typography variant="h6">Low Stock Alerts</Typography>
                  </Box>
                  {stats.lowStockProducts.length === 0 ? (
                    <Typography color="text.secondary">All products well stocked</Typography>
                  ) : stats.lowStockProducts.map((p) => (
                    <Typography key={p._id} variant="body2">{p.name} — only {p.stock} left</Typography>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}

      {tab === 1 && (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
            <Button variant="contained" startIcon={<Add />} onClick={openNewProduct}>Add Product</Button>
          </Box>
          <Card>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Product</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Price</TableCell>
                  <TableCell>Stock</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((p) => (
                  <TableRow key={p._id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Avatar src={p.images?.[0]} variant="rounded" />
                        {p.name}
                      </Box>
                    </TableCell>
                    <TableCell>{p.category?.name}</TableCell>
                    <TableCell>₹{p.price}</TableCell>
                    <TableCell>
                      <Chip size="small" label={p.stock} color={p.stock <= 5 ? 'warning' : 'default'} />
                    </TableCell>
                    <TableCell><Chip size="small" label={p.isActive ? 'Active' : 'Inactive'} color={p.isActive ? 'success' : 'default'} /></TableCell>
                    <TableCell align="right">
                      <IconButton size="small" onClick={() => openJourneyDialog(p)} title="Manage Journey"><Timeline fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={() => window.open(p.qrCode, '_blank')} title="View QR"><QrCode2 fontSize="small" /></IconButton>
                      <IconButton size="small" onClick={() => openEditProduct(p)}><Edit fontSize="small" /></IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDeleteProduct(p._id)}><Delete fontSize="small" /></IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </>
      )}

      {tab === 2 && (
        <Card>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Total</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Update</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((o) => (
                <TableRow key={o._id}>
                  <TableCell>#{o._id.slice(-8).toUpperCase()}</TableCell>
                  <TableCell>{new Date(o.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>₹{o.totalPrice.toFixed(2)}</TableCell>
                  <TableCell><Chip size="small" label={o.orderStatus} /></TableCell>
                  <TableCell>
                    <FormControl size="small" sx={{ minWidth: 160 }}>
                      <Select value={o.orderStatus} onChange={(e) => handleOrderStatusChange(o._id, e.target.value)}>
                        {['Confirmed', 'Processing', 'Shipped', 'Out For Delivery', 'Delivered'].map((s) => (
                          <MenuItem key={s} value={s}>{s}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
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
              <TableRow>
                <TableCell>Customer</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Orders</TableCell>
                <TableCell>Total Spent</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {customers.map((c) => (
                <TableRow key={c._id}>
                  <TableCell>{c.name}</TableCell>
                  <TableCell>{c.email}</TableCell>
                  <TableCell>{c.totalOrders}</TableCell>
                  <TableCell>₹{c.totalSpent.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Product Add/Edit Dialog */}
      <Dialog open={productDialog} onClose={() => setProductDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField fullWidth margin="dense" label="Name" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} />
          <TextField fullWidth margin="dense" label="Description" multiline rows={3} value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} />
          <TextField fullWidth select margin="dense" label="Category" value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}>
            {categories.map((c) => <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>)}
          </TextField>
          <Grid container spacing={2}>
            <Grid item xs={6}><TextField fullWidth margin="dense" type="number" label="Price (₹)" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} /></Grid>
            <Grid item xs={6}><TextField fullWidth margin="dense" type="number" label="Discount Price (₹)" value={productForm.discountPrice} onChange={(e) => setProductForm({ ...productForm, discountPrice: e.target.value })} /></Grid>
            <Grid item xs={6}><TextField fullWidth margin="dense" type="number" label="Stock" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} /></Grid>
            <Grid item xs={6}><TextField fullWidth margin="dense" label="Unit" value={productForm.unit} onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })} /></Grid>
          </Grid>
          <TextField fullWidth margin="dense" label="Location" value={productForm.location} onChange={(e) => setProductForm({ ...productForm, location: e.target.value })} />
          <TextField fullWidth margin="dense" label="Tags (comma separated)" value={productForm.tags} onChange={(e) => setProductForm({ ...productForm, tags: e.target.value })} />
          <Button variant="outlined" component="label" sx={{ mt: 2 }}>
            Upload Images
            <input type="file" hidden multiple accept="image/*" onChange={(e) => setImageFiles(Array.from(e.target.files))} />
          </Button>
          {imageFiles.length > 0 && <Typography variant="caption" sx={{ ml: 2 }}>{imageFiles.length} file(s) selected</Typography>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProductDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveProduct} disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
        </DialogActions>
      </Dialog>

      {/* Journey management dialog */}
      <Dialog open={!!journeyDialog} onClose={() => setJourneyDialog(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Manage Journey — {journeyDialog?.name}</DialogTitle>
        <DialogContent>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>Existing Steps ({journeySteps.length})</Typography>
          {journeySteps.map((s, idx) => (
            <Box key={s._id || idx} sx={{ mb: 1, p: 1, border: '1px solid', borderColor: 'grey.200', borderRadius: 1 }}>
              <Typography variant="body2" fontWeight={600}>{s.stage} — {s.title}</Typography>
              {s.location && <Typography variant="caption" color="text.secondary">{s.location}</Typography>}
            </Box>
          ))}
          <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>Add New Step</Typography>
          <TextField fullWidth select margin="dense" label="Stage" value={stepForm.stage} onChange={(e) => setStepForm({ ...stepForm, stage: e.target.value })}>
            {JOURNEY_STAGES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
          </TextField>
          <TextField fullWidth margin="dense" label="Title" value={stepForm.title} onChange={(e) => setStepForm({ ...stepForm, title: e.target.value })} />
          <TextField fullWidth margin="dense" label="Description" multiline rows={2} value={stepForm.description} onChange={(e) => setStepForm({ ...stepForm, description: e.target.value })} />
          <TextField fullWidth margin="dense" label="Location" value={stepForm.location} onChange={(e) => setStepForm({ ...stepForm, location: e.target.value })} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setJourneyDialog(null)}>Close</Button>
          <Button variant="contained" onClick={handleAddStep}>Add Step</Button>
        </DialogActions>
      </Dialog>

      <Fab color="primary" sx={{ position: 'fixed', bottom: 24, right: 24, display: { md: 'none' } }} onClick={openNewProduct}>
        <Add />
      </Fab>
    </Container>
  );
};

export default SellerDashboard;
