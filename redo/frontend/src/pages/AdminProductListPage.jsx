// frontend/src/pages/AdminProductListPage.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAdminAuth } from '../context/AdminAuthContext';
import { Link } from 'react-router-dom';
import AdminNav from '../components/AdminNav';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  CircularProgress
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';

const AdminProductListPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { admin } = useAdminAuth();

  const fetchProducts = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${admin.token}` } };
      const { data } = await axios.get('http://localhost:5000/api/products', config);
      setProducts(data);
    } catch (error) {
      console.error('Failed to fetch products', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const config = { headers: { Authorization: `Bearer ${admin.token}` } };
        await axios.delete(`http://localhost:5000/api/products/${id}`, config);
        alert('Product deleted successfully');
        fetchProducts();
      } catch (error) {
        alert('Failed to delete product');
      }
    }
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
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            alignItems: 'center',
            mb: 3,
          }}
        >
          <Typography variant="h4" sx={{ mb: { xs: 1, sm: 0 } }}>
            Product Management
          </Typography>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            component={Link}
            to="/admin/product/add"
            sx={{ whiteSpace: 'nowrap' }}
          >
            Add Product
          </Button>
        </Box>

        {/* Scrollable table wrapper */}
        <TableContainer
          component={Paper}
          elevation={3}
          sx={{
            overflowX: { xs: 'scroll', md: 'visible' }, // mobile → scroll, desktop → normal
            WebkitOverflowScrolling: 'touch', // momentum scroll for iOS
            msOverflowStyle: 'auto', // IE
            scrollbarWidth: 'thin', // Firefox
            '&::-webkit-scrollbar': {
              height: '6px', // scrollbar height on Chrome
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#aaa',
              borderRadius: '4px',
            },
          }}
        >
          <Table
            sx={{
              minWidth: { xs: 600, md: '100%' }, // mobile → scroll, desktop → full width
              tableLayout: 'auto',
            }}
            aria-label="products table"
          >
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>NAME</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>BRAND</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>TYPE</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>PRICE</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>STOCK</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }} align="right">
                  ACTIONS
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {products.map((product) => (
                <TableRow key={product._id} hover>
                  <TableCell sx={{ wordBreak: 'break-word' }}>{product.name}</TableCell>
                  <TableCell sx={{ wordBreak: 'break-word' }}>{product.brand}</TableCell>
                  <TableCell>
                    <Chip
                      label={product.type}
                      size="small"
                      color={product.type === 'Non-Veg' ? 'error' : 'success'}
                    />
                  </TableCell>
                  <TableCell>₹{product.price}</TableCell>
                  <TableCell>{product.stock_quantity}</TableCell>
                  <TableCell align="right">
                    <IconButton
                      component={Link}
                      to={`/admin/product/${product._id}/edit`}
                      color="primary"
                      size="small"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      onClick={() => handleDelete(product._id)}
                      color="error"
                      size="small"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
};

export default AdminProductListPage;
