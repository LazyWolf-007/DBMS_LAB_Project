// frontend/src/pages/CheckoutPage.jsx
import { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Box, 
  Paper, 
  Typography, 
  Grid, 
  TextField, 
  Button, 
  Radio, 
  RadioGroup, 
  FormControlLabel, 
  Card, 
  CardContent,
  IconButton,
  Chip,
  Divider,
  useMediaQuery
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useTheme } from '@mui/material/styles';

const CheckoutPage = () => {
  const { cartItems, clearCart, totalPrice } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [newAddress, setNewAddress] = useState({
    name: '', phone: '', pincode: '', locality: '', address: '', city: '', state: ''
  });

  const fetchAddresses = async () => {
    try {
      if (user) {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const { data } = await axios.get('http://localhost:5000/api/users/profile/addresses', config);
        setAddresses(data);
        if (data.length > 0 && !selectedAddressId) {
          setSelectedAddressId(data[0]._id);
        }
      }
    } catch (error) {
      console.error('Failed to fetch addresses', error);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [user]);

  const handleAddressChange = (e) => {
    setNewAddress({ ...newAddress, [e.target.name]: e.target.value });
  };
  
  const handleEditClick = (address) => {
      setEditingAddressId(address._id);
      setNewAddress(address);
      setShowNewAddressForm(true);
  };

  const handleSaveAddress = async (e) => {
      e.preventDefault();
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      try {
          let response;
          if (editingAddressId) {
              response = await axios.put(`http://localhost:5000/api/users/profile/addresses/${editingAddressId}`, newAddress, config);
          } else {
              response = await axios.post('http://localhost:5000/api/users/profile/addresses', newAddress, config);
          }
          setAddresses(response.data);
          setSelectedAddressId(editingAddressId || response.data[response.data.length - 1]._id);
          setShowNewAddressForm(false);
          setEditingAddressId(null);
          setNewAddress({ name: '', phone: '', pincode: '', locality: '', address: '', city: '', state: '' });
      } catch (error) {
          alert('Failed to save address.');
      }
  };

  const placeOrderHandler = async () => {
      if (!selectedAddressId) {
          alert('Please select a delivery address.');
          return;
      }
      const shippingDetails = addresses.find(addr => addr._id === selectedAddressId);
      try {
        const orderData = {
          orderItems: cartItems.map(item => ({ 
            _id: item._id, 
            name: item.name, 
            quantity: item.quantity, 
            price: item.price,
            brand: item.brand,
            type: item.type 
          })),
          totalPrice,
          shippingAddress: shippingDetails,
        };
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        await axios.post('http://localhost:5000/api/orders', orderData, config);
        alert('Order placed successfully!');
        clearCart();
        navigate('/');
      } catch (error) {
        alert('Failed to place order.');
        console.error('Checkout error:', error);
      }
  };

  const handleCancelForm = () => {
    setShowNewAddressForm(false);
    setEditingAddressId(null);
    setNewAddress({ name: '', phone: '', pincode: '', locality: '', address: '', city: '', state: '' });
  };

  return (
    <Box sx={{ p: 3, maxWidth: '900px', margin: 'auto' }}>
      {/* Back Button */}
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/cart')} sx={{ mb: 3 }}>
        Back to Cart
      </Button>

      {/* Delivery Addresses */}
      <Typography variant="h4" gutterBottom>Select Delivery Address</Typography>
      <RadioGroup value={selectedAddressId} onChange={(e) => setSelectedAddressId(e.target.value)}>
        {addresses.map(addr => (
          <Card key={addr._id} variant="outlined" sx={{ mb: 2 }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <FormControlLabel value={addr._id} control={<Radio />} label={
                <Box>
                  <Typography sx={{ fontWeight: 'bold' }}>{addr.name}, {addr.phone}</Typography>
                  <Typography variant="body2" color="text.secondary">{`${addr.address}, ${addr.locality}, ${addr.city}, ${addr.state} - ${addr.pincode}`}</Typography>
                </Box>
              } />
              <IconButton onClick={() => handleEditClick(addr)} size="small" aria-label="edit address">
                  <EditIcon />
              </IconButton>
            </CardContent>
          </Card>
        ))}
      </RadioGroup>
      
      {!showNewAddressForm && (
        <Button 
          variant="outlined" 
          onClick={() => { 
            setShowNewAddressForm(true); 
            setEditingAddressId(null); 
            setNewAddress({ name: user.name, phone: user.phone, pincode: '', locality: '', address: '', city: '', state: '' }); 
          }} 
          sx={{ mb: 2 }}
        >
          + Add a New Address
        </Button>
      )}

      {showNewAddressForm && (
        <Paper component="form" onSubmit={handleSaveAddress} sx={{ mt: 2, p: 3 }}>
          <Typography variant="h6" gutterBottom>{editingAddressId ? 'Edit Address' : 'Add a New Address'}</Typography>
          <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}><TextField name="name" label="Name" fullWidth required value={newAddress.name} onChange={handleAddressChange} /></Grid>
              <Grid item xs={12} sm={6}><TextField name="phone" label="Mobile Number" fullWidth required value={newAddress.phone} onChange={handleAddressChange} /></Grid>
              <Grid item xs={12} sm={6}><TextField name="pincode" label="Pincode" fullWidth required value={newAddress.pincode} onChange={handleAddressChange} /></Grid>
              <Grid item xs={12} sm={6}><TextField name="locality" label="Locality" fullWidth required value={newAddress.locality} onChange={handleAddressChange} /></Grid>
              <Grid item xs={12}><TextField name="address" label="Address (Area & Street)" fullWidth multiline rows={3} required value={newAddress.address} onChange={handleAddressChange} /></Grid>
              <Grid item xs={12} sm={6}><TextField name="city" label="City" fullWidth required value={newAddress.city} onChange={handleAddressChange} /></Grid>
              <Grid item xs={12} sm={6}><TextField name="state" label="State" fullWidth required value={newAddress.state} onChange={handleAddressChange} /></Grid>
              <Grid item xs={12}>
                <Button type="submit" variant="contained">{editingAddressId ? 'Save Changes' : 'Save & Use This Address'}</Button>
                <Button variant="text" onClick={handleCancelForm} sx={{ ml: 1 }}>Cancel</Button>
              </Grid>
          </Grid>
        </Paper>
      )}

      <Divider sx={{ my: 4 }} />

      {/* Order Summary */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>Order Summary</Typography>

        {!isMobile ? (
          // Horizontal Table Layout for Desktop
          <>
            <Grid container spacing={1} sx={{ fontWeight: 'bold', mb: 1 }}>
              <Grid item xs={5}>Product</Grid>
              <Grid item xs={2}>Qty</Grid>
              <Grid item xs={2}>Price/unit</Grid>
              <Grid item xs={3}>Subtotal</Grid>
            </Grid>
            <Divider sx={{ mb: 1 }} />
            {cartItems.map(item => (
              <Grid container spacing={1} key={item._id} alignItems="center" sx={{ mb: 1 }}>
                <Grid item xs={5}>
                  <Typography>{item.name}</Typography>
                  <Chip label={item.type} size="small" color={item.type === 'Non-Veg' ? 'error' : 'success'} sx={{ mt: 0.5 }} />
                </Grid>
                <Grid item xs={2}><Typography>{item.quantity}</Typography></Grid>
                <Grid item xs={2}><Typography>₹{item.price}</Typography></Grid>
                <Grid item xs={3}><Typography sx={{ fontWeight: 'bold' }}>₹{(item.price * item.quantity).toFixed(2)}</Typography></Grid>
              </Grid>
            ))}
          </>
        ) : (
          // Vertical Card Layout for Mobile
          <>
            {cartItems.map(item => (
              <Card key={item._id} variant="outlined" sx={{ mb: 2, p: 2 }}>
                <Typography sx={{ fontWeight: 'bold' }}>{item.name}</Typography>
                <Chip label={item.type} size="small" color={item.type === 'Non-Veg' ? 'error' : 'success'} sx={{ mt: 0.5, mb: 1 }} />
                <Typography>Quantity: {item.quantity}</Typography>
                <Typography>Price/unit: ₹{item.price}</Typography>
                <Typography sx={{ fontWeight: 'bold' }}>Subtotal: ₹{(item.price * item.quantity).toFixed(2)}</Typography>
              </Card>
            ))}
          </>
        )}

        <Divider sx={{ my: 2 }} />
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>Total Price: ₹{totalPrice.toFixed(2)}</Typography>

        <Button 
          variant="contained" 
          sx={{ mt: 3, width: '100%', p: 1.5, borderRadius: '12px', fontSize: '1.1rem' }}
          onClick={placeOrderHandler}
          disabled={!selectedAddressId || cartItems.length === 0}
        >
          Place Order
        </Button>
      </Paper>
    </Box>
  );
};

export default CheckoutPage;
