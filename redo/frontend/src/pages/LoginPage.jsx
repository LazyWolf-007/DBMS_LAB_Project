import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useAdminAuth } from '../context/AdminAuthContext';
import { 
  Container, 
  Box, 
  Paper, 
  Typography, 
  TextField, 
  Button, 
  Link, 
  ToggleButton, 
  ToggleButtonGroup 
} from '@mui/material';

const LoginPage = () => {
  const [loginType, setLoginType] = useState('user'); // 'user' or 'admin'
  const [identifier, setIdentifier] = useState(''); // This will be phone or email
  const [password, setPassword] = useState('');
  
  const navigate = useNavigate();
  const { login } = useAuth();
  const { adminLogin } = useAdminAuth();

  const handleLoginTypeChange = (event, newLoginType) => {
    if (newLoginType !== null) {
      setLoginType(newLoginType);
      setIdentifier(''); // Reset identifier when switching
      setPassword('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loginType === 'user') {
      try {
        const { data } = await axios.post('http://localhost:5000/api/users/login', { phone: identifier, password });
        login(data);
        navigate('/');
      } catch (error) {
        alert('User login failed: ' + (error.response?.data?.message || 'Server error'));
      }
    } else { // Admin login
      try {
        const { data } = await axios.post('http://localhost:5000/api/admin/login', { email: identifier, password });
        adminLogin(data);
        navigate('/admin/dashboard');
      } catch (error) {
        alert('Admin login failed: ' + (error.response?.data?.message || 'Server error'));
      }
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <Paper elevation={3} sx={{ marginTop: 8, padding: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Typography component="h1" variant="h5">
          Welcome Back
        </Typography>
        <Typography component="p" color="text.secondary" sx={{ mt: 1 }}>
          Please sign in to continue
        </Typography>

        <ToggleButtonGroup
          color="primary"
          value={loginType}
          exclusive
          onChange={handleLoginTypeChange}
          aria-label="Login Type"
          sx={{ mt: 3, mb: 2 }}
        >
          <ToggleButton value="user">User</ToggleButton>
          <ToggleButton value="admin">Admin</ToggleButton>
        </ToggleButtonGroup>

        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ width: '100%' }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id={loginType === 'user' ? 'phone' : 'email'}
            label={loginType === 'user' ? 'Phone Number' : 'Email Address'}
            name={loginType === 'user' ? 'phone' : 'email'}
            autoComplete={loginType === 'user' ? 'tel' : 'email'}
            autoFocus
            type={loginType === 'user' ? 'tel' : 'email'}
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2, p: 1.5 }}
          >
            Sign In
          </Button>
          {loginType === 'user' && (
            <Grid container justifyContent="flex-end">
              <Grid item>
                <Link component={RouterLink} to="/register" variant="body2">
                  {"Don't have an account? Sign Up"}
                </Link>
              </Grid>
            </Grid>
          )}
        </Box>
      </Paper>
    </Container>
  );
};

// We need to import Grid for the link at the bottom
import { Grid } from '@mui/material';

export default LoginPage;
