// frontend/src/pages/AdminDashboardPage.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAdminAuth } from '../context/AdminAuthContext';
import AdminNav from '../components/AdminNav';
import { 
  Box, 
  Typography, 
  Grid, 
  Paper, 
  CircularProgress,
  Chip 
} from '@mui/material';
import { 
  ShoppingCart as ShoppingCartIcon,
  ShoppingBag as ShoppingBagIcon,
  AccessTime as AccessTimeIcon,
  Warning as WarningIcon,
  MonetizationOn as MonetizationOnIcon
} from '@mui/icons-material';

const AdminDashboardPage = () => {
  const [dashboardData, setDashboardData] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalProducts: 0,
    lowStockItems: [],
  });
  const [loading, setLoading] = useState(true);
  const { admin } = useAdminAuth();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (admin) {
          const config = { headers: { Authorization: `Bearer ${admin.token}` } };
          const productsRes = await axios.get('http://localhost:5000/api/products', config);
          const ordersRes = await axios.get('http://localhost:5000/api/orders', config);

          const products = productsRes.data;
          const orders = ordersRes.data;

          const totalProducts = products.length;
          const totalOrders = orders.length;
          const pendingOrders = orders.filter(order => order.status === 'Processing' || order.status === 'Shipped').length;
          const deliveredOrders = orders.filter(order => order.status === 'Delivered');
          
          const totalRevenue = deliveredOrders.reduce((sum, order) => sum + order.totalPrice, 0);

          const lowStockThreshold = 10;
          const lowStockItems = products
            .filter(product => product.stock_quantity <= lowStockThreshold)
            .map(product => ({
              id: product._id,
              name: product.name,
              stock: product.stock_quantity
            }));

          setDashboardData({ totalRevenue, totalOrders, pendingOrders, totalProducts, lowStockItems });
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [admin]);

  const DashboardCard = ({ title, value, icon, bgColor = '#fff', textColor = '#333' }) => (
    <Paper 
      elevation={3} 
      sx={{ 
        p: 2, 
        display: 'flex', 
        flexDirection: 'column', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        minHeight: '120px',
        borderRadius: '12px',
        backgroundColor: bgColor,
        color: textColor,
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-5px)',
          boxShadow: '0 8px 16px rgba(0,0,0,0.1)'
        }
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', mb: 1 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 'medium' }}>{title}</Typography>
        {React.cloneElement(icon, { sx: { fontSize: 28, opacity: 0.6 } })}
      </Box>
      <Typography variant="h4" sx={{ fontWeight: 'bold', wordBreak: 'break-word' }}>{value}</Typography>
    </Paper>
  );

  return (
    <Box>
      <AdminNav />
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h4" gutterBottom sx={{ mb: 4 }}>Dashboard</Typography>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>
        ) : (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <DashboardCard title="Total Products" value={dashboardData.totalProducts} icon={<ShoppingBagIcon />} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <DashboardCard title="Total Orders" value={dashboardData.totalOrders} icon={<ShoppingCartIcon />} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <DashboardCard title="Pending Orders" value={dashboardData.pendingOrders} icon={<AccessTimeIcon />} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Paper
                elevation={3}
                sx={{
                  p: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  minHeight: '120px',
                  borderRadius: '12px',
                  backgroundColor: dashboardData.lowStockItems.length > 0 ? '#ffe0b2' : '#fff',
                  color: dashboardData.lowStockItems.length > 0 ? '#e65100' : '#333',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', mb: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'medium' }}>Low Stock Items</Typography>
                  <WarningIcon sx={{ fontSize: 28, opacity: 0.6 }} />
                </Box>
                {dashboardData.lowStockItems.length > 0 ? (
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>{dashboardData.lowStockItems.length}</Typography>
                    <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap' }}>
                      {dashboardData.lowStockItems.slice(0, 3).map(item => (
                        <Chip key={item.id} label={`${item.name} (${item.stock})`} size="small" color="warning" sx={{ mr: 0.5, mb: 0.5 }} />
                      ))}
                      {dashboardData.lowStockItems.length > 3 &&
                        <Chip label={`+${dashboardData.lowStockItems.length - 3} more`} size="small" color="warning" sx={{ mb: 0.5 }} />
                      }
                    </Box>
                  </Box>
                ) : (
                  <Typography variant="h6">No low stock items</Typography>
                )}
              </Paper>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <DashboardCard title="Total Revenue" value={`₹${dashboardData.totalRevenue.toFixed(2)}`} icon={<MonetizationOnIcon />} />
            </Grid>
          </Grid>
        )}
      </Box>
    </Box>
  );
};

export default AdminDashboardPage;
