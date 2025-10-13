import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Grid, Card, CardContent, CardActions, Typography, Button, Box } from '@mui/material';

const SearchPage = () => {
  const { keyword } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(`http://localhost:5000/api/products?keyword=${keyword}`);
        setProducts(data);
      } catch (error) {
        console.error('Error fetching search results:', error);
      }
      setLoading(false);
    };

    if (keyword) {
      fetchProducts();
    }
  }, [keyword]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Search Results for "{keyword}"
      </Typography>
      
      {loading ? (
        <Typography>Loading...</Typography>
      ) : (
        <Grid container spacing={4}>
          {products.length > 0 ? (
            products.map((product) => (
              <Grid item key={product._id} xs={12} sm={6} md={4} lg={3}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography gutterBottom variant="h5" component="h2">{product.name}</Typography>
                    <Typography>{product.description}</Typography>
                    <Typography variant="h6" sx={{ mt: 2 }}>Price: ₹{product.price}</Typography>
                    <Typography color="text.secondary">Stock: {product.stock_quantity}</Typography>
                  </CardContent>
                  <CardActions>
                    {user && (
                      <Button variant="contained" color="primary" onClick={() => addToCart(product)} fullWidth>
                        Add to Cart
                      </Button>
                    )}
                  </CardActions>
                </Card>
              </Grid>
            ))
          ) : (
            <Typography>No products found matching your search.</Typography>
          )}
        </Grid>
      )}
    </Box>
  );
};

export default SearchPage;
