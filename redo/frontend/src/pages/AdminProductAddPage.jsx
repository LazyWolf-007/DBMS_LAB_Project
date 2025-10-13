// frontend/src/pages/AdminProductAddPage.jsx
import { useState } from 'react';
import axios from 'axios';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useNavigate } from 'react-router-dom';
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
  Grid
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const AdminProductAddPage = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(''); // initially blank
  const [stock_quantity, setStockQuantity] = useState(''); // initially blank
  const [brand, setBrand] = useState('');
  const [type, setType] = useState('Other');
  const [image, setImage] = useState('');
  const { admin } = useAdminAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Optional: convert blank to 0 if user leaves empty
    const finalPrice = price === '' ? 0 : Number(price);
    const finalStock = stock_quantity === '' ? 0 : Number(stock_quantity);

    try {
      const config = { headers: { Authorization: `Bearer ${admin.token}` } };
      await axios.post(
        'http://localhost:5000/api/products',
        { name, description, price: finalPrice, stock_quantity: finalStock, brand, type, image },
        config
      );
      alert('Product added successfully!');
      navigate('/admin/products');
    } catch (error) {
      alert('Failed to add product. Check console.');
      console.error('Add product error:', error.response ? error.response.data : error.message);
    }
  };

  return (
    <Box>
      <AdminNav />
      <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 800, margin: 'auto' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/admin/products')}
          >
            Back
          </Button>
          <Typography variant="h4" component="h1">
            Add New Product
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
                  value={price}
                  placeholder="Enter price"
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
                  value={stock_quantity}
                  placeholder="Enter stock quantity"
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
                  Save Product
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

export default AdminProductAddPage;
