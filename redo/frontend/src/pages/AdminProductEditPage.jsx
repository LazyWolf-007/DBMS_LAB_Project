// frontend/src/pages/AdminProductEditPage.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import AdminNav from '../components/AdminNav';
import {
  Box,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Grid,
  CircularProgress
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const AdminProductEditPage = () => {
  const { id } = useParams(); // product ID
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(''); // initially blank
  const [stock_quantity, setStockQuantity] = useState(''); // initially blank
  const [brand, setBrand] = useState('');
  const [type, setType] = useState('Other');
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(true);
  const { admin } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (admin) {
          const { data } = await axios.get(`http://localhost:5000/api/products/${id}`);
          setName(data.name || '');
          setDescription(data.description || '');
          setPrice(data.price ?? ''); // blank if undefined
          setStockQuantity(data.stock_quantity ?? '');
          setBrand(data.brand || '');
          setType(data.type || 'Other');
          setImage(data.image || '');
        }
      } catch (error) {
        alert('Failed to fetch product details.');
        console.error('Fetch product error:', error.response ? error.response.data : error.message);
        navigate('/admin/products');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, admin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const finalPrice = price === '' ? 0 : Number(price);
    const finalStock = stock_quantity === '' ? 0 : Number(stock_quantity);

    try {
      const config = { headers: { Authorization: `Bearer ${admin.token}` } };
      await axios.put(
        `http://localhost:5000/api/products/${id}`,
        { name, description, price: finalPrice, stock_quantity: finalStock, brand, type, image },
        config
      );
      alert('Product updated successfully!');
      navigate('/admin/products');
    } catch (error) {
      alert('Failed to update product. Check console for details.');
      console.error('Update product error:', error.response ? error.response.data : error.message);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <AdminNav />
      <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 800, margin: 'auto' }}>
        {/* Header with Back Button */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/admin/products')}
          >
            Back
          </Button>
          <Typography variant="h4" component="h1">
            Edit Product
          </Typography>
        </Box>

        <Paper elevation={3} sx={{ p: 3, mt: 2 }}>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  label="Product Name"
                  fullWidth
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Description"
                  fullWidth
                  multiline
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Price"
                  type="number"
                  fullWidth
                  required
                  placeholder="Enter price"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  inputProps={{ min: 0 }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Stock Quantity"
                  type="number"
                  fullWidth
                  required
                  placeholder="Enter stock quantity"
                  value={stock_quantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  inputProps={{ min: 0 }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Brand"
                  fullWidth
                  required
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Type</InputLabel>
                  <Select
                    value={type}
                    label="Type"
                    onChange={(e) => setType(e.target.value)}
                  >
                    <MenuItem value="Non-Veg">Non-Veg</MenuItem>
                    <MenuItem value="Veg">Veg</MenuItem>
                    <MenuItem value="Other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Image URL"
                  fullWidth
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  helperText="Optional. e.g., /images/product.jpg"
                />
              </Grid>

              <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<SaveIcon />}
                  type="submit"
                >
                  Update Product
                </Button>

                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={() => navigate('/admin/products')}
                >
                  Cancel
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Box>
    </Box>
  );
};

export default AdminProductEditPage;
