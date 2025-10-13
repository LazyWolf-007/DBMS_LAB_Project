import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  CircularProgress,
  Card,
  CardContent,
  Chip,
  useMediaQuery,
  Divider
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm')); // true for small screens

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        if (user) {
          const config = { headers: { Authorization: `Bearer ${user.token}` } };
          const { data } = await axios.get('http://localhost:5000/api/orders/myorders', config);
          setOrders(data);
        }
      } catch (error) {
        console.error('Failed to fetch orders', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyOrders();
  }, [user]);

  const toggleDetails = (orderId) => {
    setExpandedOrderId(prevId => (prevId === orderId ? null : orderId));
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: '2rem' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: '95%', margin: 'auto' }}>
      
      {/* Back Button */}
      <Button
        variant="outlined"
        sx={{ mb: 2, fontSize: { xs: '0.8rem', sm: '0.9rem' } }}
        onClick={() => navigate('/')}
      >
        &larr; Back to Home
      </Button>

      <Typography variant="h4" gutterBottom sx={{ fontSize: { xs: '1.5rem', sm: '2rem' } }}>
        My Orders
      </Typography>

      {orders.length === 0 ? (
        <Typography sx={{ fontSize: { xs: '0.9rem', sm: '1rem' } }}>
          You have not placed any orders yet.
        </Typography>
      ) : (
        <>
          {isMobile ? (
            // --- MOBILE VERSION: stacked cards ---
            orders.map((order) => (
              <Card key={order._id} variant="outlined" sx={{ mb: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold', fontSize: '0.9rem' }}>
                      Order ID: {order._id}
                    </Typography>
                    <Typography variant="subtitle2" sx={{ fontSize: '0.85rem', color: 'text.secondary' }}>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1, flexWrap: 'wrap' }}>
                    <Typography variant="body2" sx={{ fontSize: '0.85rem' }}>
                      Total: ₹{order.totalPrice.toFixed(2)}
                    </Typography>
                    <Chip
                      label={order.status}
                      color={
                        order.status === 'Delivered' ? 'success' :
                        order.status === 'Shipped' ? 'info' :
                        order.status === 'Canceled' ? 'error' : 'warning'
                      }
                      size="small"
                    />
                  </Box>
                  <Button
                    variant="outlined"
                    size="small"
                    sx={{ mt: 1, fontSize: '0.8rem' }}
                    onClick={() => toggleDetails(order._id)}
                  >
                    {expandedOrderId === order._id ? 'Hide Details' : 'View Details'}
                  </Button>

                  {expandedOrderId === order._id && (
                    <Box sx={{ mt: 1 }}>
                      <Divider sx={{ mb: 1 }} />
                      {order.orderItems.map((item, index) => (
                        <Card key={index} variant="outlined" sx={{ mb: 1 }}>
                          <CardContent sx={{ p: 1.5 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                              <Typography variant="subtitle2" sx={{ fontWeight: 'bold', fontSize: '0.85rem' }}>
                                {item.name}
                              </Typography>
                              <Chip
                                label={item.type || 'N/A'}
                                size="small"
                                color={item.type === 'Non-Veg' ? 'error' : 'success'}
                              />
                            </Box>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                              Brand: {item.brand || 'N/A'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                              Quantity: {item.quantity}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                              Price per item: ₹{item.price.toFixed(2)}
                            </Typography>
                            <Divider sx={{ my: 0.5 }} />
                            <Typography sx={{ mt: 0.5, fontWeight: 'bold', fontSize: '0.85rem', textAlign: 'right' }}>
                              Subtotal: ₹{(item.price * item.quantity).toFixed(2)}
                            </Typography>
                          </CardContent>
                        </Card>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            ))
          ) : (
            // --- DESKTOP VERSION: table ---
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>ORDER ID</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>DATE</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>TOTAL</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>STATUS</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>ACTIONS</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {orders.map((order) => (
                    <React.Fragment key={order._id}>
                      <TableRow hover>
                        <TableCell sx={{ fontSize: '0.85rem' }}>{order._id}</TableCell>
                        <TableCell sx={{ fontSize: '0.85rem' }}>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell sx={{ fontSize: '0.85rem' }}>₹{order.totalPrice.toFixed(2)}</TableCell>
                        <TableCell>
                          <Chip
                            label={order.status}
                            color={
                              order.status === 'Delivered' ? 'success' :
                              order.status === 'Shipped' ? 'info' :
                              order.status === 'Canceled' ? 'error' : 'warning'
                            }
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Button variant="outlined" size="small" onClick={() => toggleDetails(order._id)}>
                            {expandedOrderId === order._id ? 'Hide Details' : 'View Details'}
                          </Button>
                        </TableCell>
                      </TableRow>

                      {expandedOrderId === order._id && (
                        <TableRow>
                          <TableCell colSpan={5} sx={{ p: 2, backgroundColor: '#f9f9f9' }}>
                            {order.orderItems.map((item, index) => (
                              <Card key={index} variant="outlined" sx={{ mb: 1 }}>
                                <CardContent sx={{ p: 1.5 }}>
                                  <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold', fontSize: '0.85rem' }}>
                                      {item.name}
                                    </Typography>
                                    <Chip
                                      label={item.type || 'N/A'}
                                      size="small"
                                      color={item.type === 'Non-Veg' ? 'error' : 'success'}
                                    />
                                  </Box>
                                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                                    Brand: {item.brand || 'N/A'}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                                    Quantity: {item.quantity}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.8rem' }}>
                                    Price per item: ₹{item.price.toFixed(2)}
                                  </Typography>
                                  <Divider sx={{ my: 0.5 }} />
                                  <Typography sx={{ mt: 0.5, fontWeight: 'bold', fontSize: '0.85rem', textAlign: 'right' }}>
                                    Subtotal: ₹{(item.price * item.quantity).toFixed(2)}
                                  </Typography>
                                </CardContent>
                              </Card>
                            ))}
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </>
      )}
    </Box>
  );
};

export default MyOrdersPage;
