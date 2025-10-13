import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Box, 
  Paper, 
  Typography, 
  Grid, 
  TextField, 
  Button, 
  IconButton, 
  Card, 
  CardContent 
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const ProfilePage = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  // Personal Info
  const [profileData, setProfileData] = useState({ name: '', phone: '' });
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Address Management
  const [addresses, setAddresses] = useState([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [addressData, setAddressData] = useState({
    name: '', phone: '', pincode: '', locality: '', address: '', city: '', state: ''
  });

  // Fetch user data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const { data } = await axios.get('http://localhost:5000/api/users/profile', config);
        setProfileData({ name: data.name, phone: data.phone });
      } catch (error) {
        console.error("Failed to fetch profile", error);
      }
    };

    const fetchAddresses = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const { data } = await axios.get('http://localhost:5000/api/users/profile/addresses', config);
        setAddresses(data);
      } catch (error) {
        console.error("Failed to fetch addresses", error);
      }
    };

    if (user) {
      fetchProfile();
      fetchAddresses();
    }
  }, [user]);

  // Personal Info handlers
  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handleProfileUpdate = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const { data: updatedUserData } = await axios.put('http://localhost:5000/api/users/profile', profileData, config);
      login(updatedUserData); // Update global state
      setIsEditingProfile(false);
      alert('Profile updated successfully!');
    } catch (error) {
      alert('Failed to update profile.');
    }
  };

  // Address handlers
  const handleAddressFormChange = (e) => {
    setAddressData({ ...addressData, [e.target.name]: e.target.value });
  };

  const handleAddAddressClick = () => {
    setEditingAddress(null);
    setAddressData({ name: user.name, phone: user.phone, pincode: '', locality: '', address: '', city: '', state: '' });
    setShowAddressForm(true);
  };

  const handleEditAddressClick = (address) => {
    setEditingAddress(address);
    setAddressData(address);
    setShowAddressForm(true);
  };

  const handleCancelAddressForm = () => {
    setShowAddressForm(false);
    setEditingAddress(null);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    const config = { headers: { Authorization: `Bearer ${user.token}` } };
    try {
      let response;
      if (editingAddress) {
        response = await axios.put(`http://localhost:5000/api/users/profile/addresses/${editingAddress._id}`, addressData, config);
      } else {
        response = await axios.post('http://localhost:5000/api/users/profile/addresses', addressData, config);
      }
      setAddresses(response.data);
      handleCancelAddressForm();
      alert('Address saved successfully!');
    } catch (error) {
      alert('Failed to save address.');
    }
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: '900px', margin: 'auto' }}>
      {/* Back to Home */}
      <Button 
        variant="outlined" 
        startIcon={<ArrowBackIcon />} 
        sx={{ mb: 3 }} 
        onClick={() => navigate('/')}
      >
        Back to Home
      </Button>

      <Typography variant="h4" gutterBottom>My Profile</Typography>
      
      {/* Personal Information */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="h6">Personal Information</Typography>
          {!isEditingProfile && (
            <Button startIcon={<EditIcon />} onClick={() => setIsEditingProfile(true)}>Edit</Button>
          )}
        </Box>

        {isEditingProfile ? (
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid item xs={12} sm={6}>
              <TextField label="Name" name="name" value={profileData.name} onChange={handleProfileChange} fullWidth />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Phone Number" name="phone" value={profileData.phone} onChange={handleProfileChange} fullWidth />
            </Grid>
            <Grid item xs={12}>
              <Button variant="contained" onClick={handleProfileUpdate}>Save</Button>
              <Button onClick={() => setIsEditingProfile(false)} sx={{ ml: 1 }}>Cancel</Button>
            </Grid>
          </Grid>
        ) : (
          <Box sx={{ mt: 2 }}>
            <Typography sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}><strong>Name:</strong> {profileData.name}</Typography>
            <Typography sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}><strong>Phone:</strong> {profileData.phone}</Typography>
          </Box>
        )}
      </Paper>

      {/* Addresses */}
      <Paper sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="h6">Manage Addresses</Typography>
          {!showAddressForm && (
            <Button onClick={handleAddAddressClick}>Add a new address</Button>
          )}
        </Box>

        {showAddressForm ? (
          <Box component="form" onSubmit={handleSaveAddress} sx={{ mt: 2 }}>
            <Typography variant="subtitle1">{editingAddress ? 'Edit Address' : 'Add a New Address'}</Typography>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}><TextField name="name" label="Name" fullWidth required value={addressData.name} onChange={handleAddressFormChange} /></Grid>
              <Grid item xs={12} sm={6}><TextField name="phone" label="Phone" fullWidth required value={addressData.phone} onChange={handleAddressFormChange} /></Grid>
              <Grid item xs={12} sm={6}><TextField name="pincode" label="Pincode" fullWidth required value={addressData.pincode} onChange={handleAddressFormChange} /></Grid>
              <Grid item xs={12} sm={6}><TextField name="locality" label="Locality" fullWidth required value={addressData.locality} onChange={handleAddressFormChange} /></Grid>
              <Grid item xs={12}><TextField name="address" label="Address" fullWidth required value={addressData.address} onChange={handleAddressFormChange} /></Grid>
              <Grid item xs={12} sm={6}><TextField name="city" label="City" fullWidth required value={addressData.city} onChange={handleAddressFormChange} /></Grid>
              <Grid item xs={12} sm={6}><TextField name="state" label="State" fullWidth required value={addressData.state} onChange={handleAddressFormChange} /></Grid>
            </Grid>
            <Box sx={{ mt: 2 }}>
              <Button type="submit" variant="contained">Save Address</Button>
              <Button onClick={handleCancelAddressForm} sx={{ ml: 1 }}>Cancel</Button>
            </Box>
          </Box>
        ) : (
          <Box sx={{ mt: 2 }}>
            {addresses.map(addr => (
              <Card key={addr._id} variant="outlined" sx={{ mb: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <div>
                      <Typography sx={{ fontWeight: 'bold', fontSize: { xs: '0.9rem', sm: '1rem' } }}>{addr.name}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' } }}>
                        {`${addr.address}, ${addr.locality}, ${addr.city}, ${addr.state} - ${addr.pincode}`}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontSize: { xs: '0.8rem', sm: '0.9rem' } }}>
                        Phone: {addr.phone}
                      </Typography>
                    </div>
                    <IconButton size="small" onClick={() => handleEditAddressClick(addr)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default ProfilePage;
