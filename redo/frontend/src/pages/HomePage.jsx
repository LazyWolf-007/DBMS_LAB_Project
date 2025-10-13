import { useState, useEffect } from 'react';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { 
  Box, 
  Grid, 
  Typography, 
  Button, 
  Card, 
  CardContent, 
  CardActions, 
  Select, 
  MenuItem, 
  FormControl, 
  InputLabel,
  Chip,
  CircularProgress
} from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import InventoryIcon from '@mui/icons-material/Inventory';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ brands: [], types: [] });
  const [selectedBrand, setSelectedBrand] = useState('All Brands');
  const [selectedType, setSelectedType] = useState('All Types');
  const { addToCart } = useCart();
  const { user } = useAuth();

  // Fetch filter options
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const { data } = await axios.get('http://localhost:5000/api/products/filters');
        setFilters({
          brands: ['All Brands', ...data.brands],
          types: ['All Types', ...data.types],
        });
      } catch (error) {
        console.error('Failed to fetch filters', error);
      }
    };
    fetchFilters();
  }, []);

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(
          `http://localhost:5000/api/products?brand=${selectedBrand}&type=${selectedType}`
        );
        setProducts(data);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [selectedBrand, selectedType]);

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: '#f8f9fa', minHeight: '100vh' }}>
      
      {/* Filter Bar */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', mb: 4 }}>
        <FormControl variant="outlined" sx={{ minWidth: { xs: '45%', sm: 200 }, bgcolor: 'white' }}>
          <InputLabel>Filter by Brand</InputLabel>
          <Select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            label="Filter by Brand"
          >
            {filters.brands.map((brand) => (
              <MenuItem key={brand} value={brand}>{brand}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl variant="outlined" sx={{ minWidth: { xs: '45%', sm: 200 }, bgcolor: 'white' }}>
          <InputLabel>Filter by Type</InputLabel>
          <Select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            label="Filter by Type"
          >
            {filters.types.map((type) => (
              <MenuItem key={type} value={type}>{type}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Products Section */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {products.map((product) => {
            let stockColor = 'green';
            if (product.stock_quantity === 0) stockColor = 'red';
            else if (product.stock_quantity < 10) stockColor = 'orange';

            return (
              <Grid 
                item 
                key={product._id} 
                xs={12} sm={6} md={4} lg={3} 
                sx={{ display: 'flex' }}
              >
                <Card 
                  sx={{ 
                    flexGrow: 1,
                    display: 'flex', 
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    borderRadius: '1rem',
                    boxShadow: '0 0.2rem 0.8rem rgba(0,0,0,0.08)',
                    bgcolor: '#fff',
                    height: '100%',
                    minHeight: '20rem', // responsive relative height
                  }}
                >
                  <CardContent sx={{ flexGrow: 1, p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column' }}>
                    {/* Product Name + Type Badge */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: '0.5rem' }}>
                      <Typography 
                        gutterBottom 
                        variant="subtitle1" 
                        component="div"
                        sx={{ 
                          fontWeight: 600,
                          flex: 1,
                          mr: 1,
                          wordBreak: 'break-word',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          fontSize: { xs: '0.9rem', sm: '1rem' }
                        }}
                      >
                        {product.name}
                      </Typography>
                      <Chip 
                        label={product.type === 'Non-Veg' ? 'NON-VEG' : 'VEG'} 
                        size="small"
                        sx={{ 
                          fontWeight: 'bold',
                          bgcolor: product.type === 'Non-Veg' ? '#d32f2f' : '#2e7d32',
                          color: 'white',
                          flexShrink: 0,
                        }}
                      />
                    </Box>

                    {/* Brand + Size */}
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                      {product.brand} • {product.size || '1kg'}
                    </Typography>

                    {/* Description */}
                    <Typography 
                      variant="body2" 
                      color="text.secondary"
                      sx={{ 
                        mt: 1,
                        flexGrow: 1,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        fontSize: { xs: '0.75rem', sm: '0.875rem' }
                      }}
                    >
                      {product.description}
                    </Typography>

                    {/* Price + Stock */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto', pt: '0.5rem' }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'green', fontSize: { xs: '0.9rem', sm: '1rem' } }}>
                        ₹{product.price.toFixed(2)}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', ml: '0.5rem' }}>
                        <InventoryIcon sx={{ fontSize: { xs: '1rem', sm: '1.2rem' }, mr: 0.5, color: stockColor }} />
                        <Typography variant="body2" sx={{ whiteSpace: 'nowrap', color: stockColor, fontSize: { xs: '0.7rem', sm: '0.8rem' } }}>
                          {product.stock_quantity === 0 ? 'Out of Stock' : `${product.stock_quantity} left`}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>

                  {/* Add to Cart Button */}
                  <CardActions sx={{ p: { xs: 1, sm: 2 }, pt: 0, mt: 'auto' }}>
                    {user && (
                      <Button
                        variant="contained"
                        fullWidth
                        startIcon={<AddShoppingCartIcon />}
                        onClick={() => addToCart(product)}
                        disabled={product.stock_quantity === 0}
                        sx={{
                          borderRadius: '0.5rem',
                          fontWeight: 'bold',
                          textTransform: 'none',
                          bgcolor: '#1976d2',
                          fontSize: { xs: '0.75rem', sm: '0.875rem' },
                          '&:hover': { bgcolor: '#115293' }
                        }}
                      >
                        {product.stock_quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
};

export default HomePage;
