import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAdminAuth } from '../context/AdminAuthContext';
import { Box, Typography, Table, TableHead, TableRow, TableCell, TableBody, TextField, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const AdminCustomerListPage = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const { admin } = useAdminAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCustomers = async () => {
      const { data } = await axios.get('/api/admin/customers', {
        headers: { Authorization: `Bearer ${admin.token}` }
      });
      setCustomers(data);
    };
    fetchCustomers();
  }, [admin]);

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone && c.phone.includes(search))
  );

  return (
    <Box>
      <Typography variant="h4" gutterBottom>Customer Management</Typography>
      <TextField
        label="Search by name, email, phone"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        fullWidth
        margin="normal"
      />
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Phone</TableCell>
            <TableCell>Total Orders</TableCell>
            <TableCell>Last Order</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredCustomers.map(cust => (
            <TableRow key={cust._id}>
              <TableCell>{cust.name}</TableCell>
              <TableCell>{cust.email}</TableCell>
              <TableCell>{cust.phone}</TableCell>
              <TableCell>{cust.totalOrders}</TableCell>
              <TableCell>{cust.lastOrder ? new Date(cust.lastOrder).toLocaleDateString() : 'N/A'}</TableCell>
              <TableCell>
                <Button variant="outlined" onClick={() => navigate(`/admin/customers/${cust._id}`)}>View</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
};

export default AdminCustomerListPage;
