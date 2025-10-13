import bcrypt from 'bcryptjs';

const users = [
  {
    name: 'Admin',
    email: 'admin@example.com',
    phone: '0000000000',
    password: bcrypt.hashSync('adminpassword', 10),
    isAdmin: true,
    address: 'Admin Address',
  },
  {
    name: 'Test Customer',
    email: 'test@example.com',
    phone: '1234567890',
    password: bcrypt.hashSync('password123', 10),
    address: '123 Main St, Mumbai',
  },
];

export default users;