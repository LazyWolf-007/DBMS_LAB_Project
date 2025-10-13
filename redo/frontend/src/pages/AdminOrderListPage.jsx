import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAdminAuth } from '../context/AdminAuthContext';
import AdminNav from '../components/AdminNav';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  CircularProgress,
  Button,
  Select,
  MenuItem,
  Grid,
  Card,
  CardContent,
  useMediaQuery
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTheme } from '@mui/material/styles';

const AdminOrderListPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const { admin } = useAdminAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const fetchOrders = async () => {
    try {
      if (admin) {
        const config = { headers: { Authorization: `Bearer ${admin.token}` } };
        const { data } = await axios.get('http://localhost:5000/api/orders', config);
        setOrders(data);
      }
    } catch (error) {
      console.error('Failed to fetch orders', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [admin]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    const currentStatus = orders.find(o => o._id === orderId)?.status || 'Processing';
    if (!newStatus || newStatus === currentStatus) return;

    if (window.confirm(`Are you sure you want to update this order to "${newStatus}"?`)) {
      try {
        const config = { headers: { Authorization: `Bearer ${admin.token}` } };
        await axios.put(`http://localhost:5000/api/orders/${orderId}/status`, { status: newStatus }, config);
        alert('Order status updated');
        setOrders(prevOrders =>
          prevOrders.map(order =>
            order._id === orderId ? { ...order, status: newStatus } : order
          )
        );
      } catch (error) {
        alert('Failed to update order status');
      }
    }
  };

  const handleDeleteOrder = async (orderId) => {
    if (window.confirm('Are you sure you want to permanently delete this order?')) {
      try {
        const config = { headers: { Authorization: `Bearer ${admin.token}` } };
        await axios.delete(`http://localhost:5000/api/orders/${orderId}`, config);
        alert('Order deleted successfully');
        fetchOrders();
      } catch (error) {
        alert('Failed to delete order');
      }
    }
  };

  const toggleOrderDetails = (orderId) => {
    setExpandedOrderId(prevId => (prevId === orderId ? null : orderId));
  };

  if (loading) {
    return (
      <Box>
        <AdminNav />
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <AdminNav />
      <Box sx={{ p: 2 }}>
        <Typography variant="h4" gutterBottom>Order Management</Typography>

        {isMobile ? (
          // ✅ MOBILE VIEW - Card layout
          <Grid container spacing={2}>
            {orders.map(order => (
              <Grid item xs={12} key={order._id}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="subtitle2" color="text.secondary">
                      ID: {order._id}
                    </Typography>
                    <Typography variant="h6">{order.user?.name || 'N/A'}</Typography>
                    <Typography>Date: {new Date(order.createdAt).toLocaleDateString()}</Typography>
                    <Typography>Total: ₹{order.totalPrice.toFixed(2)}</Typography>
                    <Typography>Status:</Typography>
                    <Chip
                      label={order.status || 'Processing'}
                      size="small"
                      color={
                        order.status === 'Delivered' ? 'success' :
                        order.status === 'Shipped' ? 'info' :
                        order.status === 'Canceled' ? 'error' : 'warning'
                      }
                      sx={{ mb: 1 }}
                    />
                    <Box sx={{ mb: 1 }}>
                      <Select
                        size="small"
                        fullWidth
                        value={order.status || 'Processing'}
                        onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                        disabled={order.status === 'Delivered' || order.status === 'Canceled'}
                      >
                        <MenuItem value="Processing">Processing</MenuItem>
                        <MenuItem value="Shipped">Shipped</MenuItem>
                        <MenuItem value="Delivered">Delivered</MenuItem>
                        <MenuItem value="Canceled">Canceled</MenuItem>
                      </Select>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Button size="small" onClick={() => toggleOrderDetails(order._id)}>
                        {expandedOrderId === order._id ? 'Hide Details' : 'Show Details'}
                      </Button>
                      <IconButton onClick={() => handleDeleteOrder(order._id)} color="error">
                        <DeleteIcon />
                      </IconButton>
                    </Box>

                    {expandedOrderId === order._id && (
                      <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle1">Order Items</Typography>
                        {order.orderItems.map((item, index) => (
                          <Card key={index} variant="outlined" sx={{ mb: 1 }}>
                            <CardContent>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography>{item.name}</Typography>
                                <Chip label={item.type} size="small" color={item.type === 'Non-Veg' ? 'error' : 'success'} />
                              </Box>
                              <Typography variant="body2">Brand: {item.brand}</Typography>
                              <Typography variant="body2">Qty: {item.quantity}</Typography>
                              <Typography variant="body2">Price: ₹{item.price.toFixed(2)}</Typography>
                            </CardContent>
                          </Card>
                        ))}
                        <Typography variant="subtitle1" sx={{ mt: 2 }}>Shipping Address</Typography>
                        <Typography>{order.shippingAddress.name}</Typography>
                        <Typography>{order.shippingAddress.address}, {order.shippingAddress.locality}</Typography>
                        <Typography>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</Typography>
                        <Typography>Phone: {order.shippingAddress.phone}</Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          // ✅ DESKTOP VIEW - Table layout
          <Box sx={{ overflowX: 'auto' }}>
            <TableContainer component={Paper} elevation={3}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>ID</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>CUSTOMER</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>DATE</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>TOTAL</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>STATUS</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>ACTIONS</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {orders.map(order => (
                    <React.Fragment key={order._id}>
                      <TableRow hover>
                        <TableCell sx={{ maxWidth: '120px', wordBreak: 'break-word' }}>{order._id}</TableCell>
                        <TableCell>{order.user?.name || 'N/A'}</TableCell>
                        <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>₹{order.totalPrice.toFixed(2)}</TableCell>
                        <TableCell>
                          <Chip
                            label={order.status || 'Processing'}
                            size="small"
                            color={
                              order.status === 'Delivered' ? 'success' :
                              order.status === 'Shipped' ? 'info' :
                              order.status === 'Canceled' ? 'error' : 'warning'
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Button variant="outlined" size="small" onClick={() => toggleOrderDetails(order._id)} sx={{ mr: 1 }}>
                            {expandedOrderId === order._id ? 'Hide' : 'Details'}
                          </Button>
                          <Select
                            size="small"
                            value={order.status || 'Processing'}
                            onChange={(e) => handleStatusUpdate(order._id, e.target.value)}
                            disabled={order.status === 'Delivered' || order.status === 'Canceled'}
                            sx={{ minWidth: 100 }}
                          >
                            <MenuItem value="Processing">Processing</MenuItem>
                            <MenuItem value="Shipped">Shipped</MenuItem>
                            <MenuItem value="Delivered">Delivered</MenuItem>
                            <MenuItem value="Canceled">Canceled</MenuItem>
                          </Select>
                          <IconButton onClick={() => handleDeleteOrder(order._id)} color="error" sx={{ ml: 1 }}>
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>

                      {expandedOrderId === order._id && (
                        <TableRow>
                          <TableCell colSpan={6} sx={{ p: 2, backgroundColor: '#f9f9f9' }}>
                            <Grid container spacing={2}>
                              <Grid item xs={12} md={6}>
                                <Typography variant="h6" gutterBottom>Order Items</Typography>
                                {order.orderItems.map((item, index) => (
                                  <Card key={index} variant="outlined" sx={{ mb: 1 }}>
                                    <CardContent>
                                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>{item.name}</Typography>
                                        <Chip label={item.type || 'N/A'} size="small" color={item.type === 'Non-Veg' ? 'error' : 'success'} />
                                      </Box>
                                      <Typography variant="body2" color="text.secondary">Brand: {item.brand || 'N/A'}</Typography>
                                      <Typography variant="body2" color="text.secondary">Quantity: {item.quantity}</Typography>
                                      <Typography variant="body2" color="text.secondary">Price: ₹{item.price.toFixed(2)}</Typography>
                                    </CardContent>
                                  </Card>
                                ))}
                              </Grid>
                              <Grid item xs={12} md={6}>
                                <Typography variant="h6" gutterBottom>Shipping Address</Typography>
                                <Typography sx={{ fontWeight: 'bold' }}>{order.shippingAddress.name}</Typography>
                                <Typography>{order.shippingAddress.address}, {order.shippingAddress.locality}</Typography>
                                <Typography>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</Typography>
                                <Typography>Phone: {order.shippingAddress.phone}</Typography>
                              </Grid>
                            </Grid>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default AdminOrderListPage;
