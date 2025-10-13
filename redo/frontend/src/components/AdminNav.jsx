import { NavLink, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';
import { AppBar, Toolbar, Typography, Button, Box, Tabs, Tab } from '@mui/material';

const AdminNav = () => {
  const { admin, adminLogout } = useAdminAuth();
  const navigate = useNavigate();
  const location = { pathname: window.location.pathname }; // Simple way to get current path for value prop

  const handleLogout = () => {
    adminLogout();
    navigate('/login');
  };

  // Determine the current tab value based on the URL path
  const getCurrentTab = () => {
    if (location.pathname.startsWith('/admin/products')) return '/admin/products';
    if (location.pathname.startsWith('/admin/orders')) return '/admin/orders';
    return '/admin/dashboard'; // Default to dashboard
  };

  return (
    <>
      <AppBar position="static" sx={{ backgroundColor: '#fff', color: '#333' }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            A.M. Fish Feeds - Admin
          </Typography>
          {admin && <Button variant="outlined" color="inherit" onClick={handleLogout}>Logout</Button>}
        </Toolbar>
      </AppBar>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Tabs 
          value={getCurrentTab()}
          aria-label="admin navigation tabs"
          indicatorColor="primary"
          textColor="primary"
        >
          <Tab label="Dashboard" value="/admin/dashboard" component={NavLink} to="/admin/dashboard" />
          <Tab label="Products" value="/admin/products" component={NavLink} to="/admin/products" />
          <Tab label="Orders" value="/admin/orders" component={NavLink} to="/admin/orders" />
        </Tabs>
      </Box>
    </>
  );
};

export default AdminNav;

