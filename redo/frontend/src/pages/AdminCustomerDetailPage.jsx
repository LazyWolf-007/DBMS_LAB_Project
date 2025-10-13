import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useAdminAuth } from '../context/AdminAuthContext';
import {
  Box,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  CircularProgress,
  Alert,
} from '@mui/material';

const AdminCustomerDetailPage = () => {
  const { id } = useParams();
  const { admin } = useAdminAuth();
  const [customer, setCustomer] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCustomerDetails = async () => {
      // Don't fetch if the admin isn't logged in yet
      if (!admin?.token) {
        setLoading(false); // Stop loading if no token
        return;
      }
      setLoading(true);
      setError('');
      try {
        const { data } = await axios.get(`/api/admin/customers/${id}`, {
          headers: { Authorization: `Bearer ${admin.token}` },
        });
        setCustomer(data.customer);
        setOrders(data.orders);
      } catch (err) {
        console.error('Failed to fetch customer details:', err);
        setError('Failed to load customer details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchCustomerDetails();
  }, [id, admin]); // Rerun when admin object is available

  const handlePaymentUpdate = async (orderId, currentStatus) => {
    const newStatus = currentStatus === 'Paid' ? 'Unpaid' : 'Paid';
    try {
      await axios.put(
        `/api/admin/customers/${id}/payment/${orderId}`,
        { status: newStatus }, // Send { status: 'Paid' } or { status: 'Unpaid' }
        { headers: { Authorization: `Bearer ${admin.token}` } }
      );
      // Update state locally for an immediate UI response
      setOrders((prevOrders) =>
        prevOrders.map((o) =>
          o._id === orderId ? { ...o, paymentStatus: newStatus } : o
        )
      );
    } catch (err) {
      console.error('Failed to update payment status:', err);
      // Inform the user of the failure
      alert('Failed to update payment status. Please try again.');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error" sx={{ m: 3 }}>{error}</Alert>;
  }

  if (!customer) {
    return (
      <Typography sx={{ p: 3 }}>
        No customer details to display. This might happen if you are not logged in as an admin.
      </Typography>
    );
  }

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Customer: {customer.name}
      </Typography>
      <Typography><strong>Email:</strong> {customer.email}</Typography>
      <Typography><strong>Phone:</strong> {customer.phone || 'N/A'}</Typography>

      <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>
        Order History
      </Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Order ID</TableCell>
            <TableCell>Date</TableCell>
            <TableCell>Total</TableCell>
            <TableCell>Delivery Status</TableCell>
            <TableCell>Payment Status</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order._id}>
              <TableCell>{order._id.substring(0, 8)}</TableCell>
              <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
              <TableCell>₹{order.totalPrice}</TableCell>
              <TableCell>{order.status}</TableCell>
              <TableCell 
                sx={{ 
                  color: order.paymentStatus === 'Paid' ? 'success.main' : 'error.main', 
                  fontWeight: 'bold' 
                }}
              >
                {order.paymentStatus || 'Unpaid'}
              </TableCell>
              <TableCell>
                <Button 
                  variant="outlined" 
                  size="small" 
                  onClick={() => handlePaymentUpdate(order._id, order.paymentStatus)}
                >
                  Mark {order.paymentStatus === 'Paid' ? 'Unpaid' : 'Paid'}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
};

export default AdminCustomerDetailPage;

