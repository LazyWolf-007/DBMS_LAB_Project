// frontend/src/pages/CartPage.jsx
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Box, 
  Typography, 
  Button, 
  IconButton, 
  Paper, 
  Divider, 
  Chip 
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const CartPage = () => {
  const { cartItems, totalPrice, increaseQuantity, decreaseQuantity, removeFromCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom>Your Shopping Cart</Typography>
        <Typography>Please <Link to="/login">log in</Link> to view your cart and add items.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 4 }, maxWidth: 1000, mx: 'auto' }}>
      {/* Back Button */}
      <Button 
        startIcon={<ArrowBackIcon />} 
        variant="outlined" 
        sx={{ mb: 3 }}
        onClick={() => navigate('/')}
      >
        Back to Products
      </Button>

      <Typography variant="h4" gutterBottom>Your Shopping Cart</Typography>

      {cartItems.length === 0 ? (
        <Box sx={{ textAlign: 'center', mt: 4 }}>
          <Typography variant="h6">Your cart is empty.</Typography>
          <Button component={Link} to="/" variant="contained" sx={{ mt: 2 }}>
            Go Shopping
          </Button>
        </Box>
      ) : (
        <Box>
          {cartItems.map((item) => (
            <Paper 
              key={item._id} 
              elevation={3} 
              sx={{ 
                p: 2, mb: 2, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, 
                justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, 
                gap: 2 
              }}
            >
              {/* Product Info */}
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6">{item.name}</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mt: 0.5 }}>
                  <Chip 
                    label={item.type} 
                    size="small" 
                    color={item.type === 'Non-Veg' ? 'error' : 'success'} 
                  />
                  <Typography color="text.secondary">Brand: {item.brand}</Typography>
                </Box>
                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                  Price: ₹{item.price} × {item.quantity} = ₹{(item.price * item.quantity).toFixed(2)}
                </Typography>
              </Box>

              {/* Quantity Controls */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: { xs: 2, sm: 0 } }}>
                <IconButton onClick={() => decreaseQuantity(item._id)} size="small">
                  <RemoveIcon />
                </IconButton>
                <Typography sx={{ fontWeight: 'bold', minWidth: 20, textAlign: 'center' }}>{item.quantity}</Typography>
                <IconButton onClick={() => increaseQuantity(item._id)} size="small">
                  <AddIcon />
                </IconButton>
                <IconButton onClick={() => removeFromCart(item._id)} size="small" color="error">
                  <DeleteIcon />
                </IconButton>
              </Box>
            </Paper>
          ))}

          <Divider sx={{ my: 3 }} />

          {/* Total and Checkout */}
          <Box 
            sx={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              flexDirection: { xs: 'column', sm: 'row' }, 
              alignItems: { xs: 'flex-start', sm: 'center' }, 
              gap: 2 
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
              Total Price: ₹{totalPrice.toFixed(2)}
            </Typography>
            <Button 
              variant="contained" 
              size="large" 
              onClick={() => navigate('/checkout')}
              sx={{ borderRadius: '24px', px: 4, py: 1.5, fontSize: '1rem' }}
            >
              Proceed to Checkout
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default CartPage;
