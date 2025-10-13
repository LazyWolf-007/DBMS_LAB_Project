# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

### JWT Token Authentication
Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

### Admin Authentication
Admin endpoints require both authentication and admin privileges.

---

## Product Endpoints

### GET /products
Get all products with optional filtering.

**Query Parameters:**
- `brand` (optional): Filter by brand name or "All Brands"
- `type` (optional): Filter by type or "All Types"

**Response:**
```json
[
  {
    "_id": "product_id",
    "name": "Product Name",
    "description": "Product description",
    "price": 99.99,
    "image": "image_url",
    "stock_quantity": 50,
    "brand": "Brand Name",
    "type": "Veg|Non-Veg|Other",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### GET /products/filters
Get unique brands and types for filter dropdowns.

**Response:**
```json
{
  "brands": ["Brand1", "Brand2", "Brand3"],
  "types": ["Veg", "Non-Veg", "Other"]
}
```

### GET /products/:id
Get a single product by ID.

**Response:**
```json
{
  "_id": "product_id",
  "name": "Product Name",
  "description": "Product description",
  "price": 99.99,
  "image": "image_url",
  "stock_quantity": 50,
  "brand": "Brand Name",
  "type": "Veg|Non-Veg|Other",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### POST /products 🔐 (Admin Only)
Create a new product.

**Request Body:**
```json
{
  "name": "Product Name",
  "description": "Product description",
  "price": 99.99,
  "image": "image_url",
  "stock_quantity": 50,
  "brand": "Brand Name",
  "type": "Veg|Non-Veg|Other"
}
```

**Response:**
```json
{
  "_id": "product_id",
  "name": "Product Name",
  "description": "Product description",
  "price": 99.99,
  "image": "image_url",
  "stock_quantity": 50,
  "brand": "Brand Name",
  "type": "Veg|Non-Veg|Other",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### PUT /products/:id 🔐 (Admin Only)
Update a product.

**Request Body:** Same as POST /products

### DELETE /products/:id 🔐 (Admin Only)
Delete a product.

**Response:**
```json
{
  "message": "Product removed"
}
```

---

## User Endpoints

### POST /users/register
Register a new user.

**Request Body:**
```json
{
  "name": "User Name",
  "phone": "1234567890",
  "address": "User Address",
  "password": "password123"
}
```

**Response:**
```json
{
  "_id": "user_id",
  "name": "User Name",
  "phone": "1234567890",
  "address": "User Address",
  "token": "jwt_token"
}
```

### POST /users/login
Authenticate user.

**Request Body:**
```json
{
  "phone": "1234567890",
  "password": "password123"
}
```

**Response:**
```json
{
  "_id": "user_id",
  "name": "User Name",
  "phone": "1234567890",
  "address": "User Address",
  "token": "jwt_token"
}
```

### GET /users/profile 🔐
Get user profile.

**Response:**
```json
{
  "_id": "user_id",
  "name": "User Name",
  "phone": "1234567890",
  "email": "user@example.com"
}
```

### PUT /users/profile 🔐
Update user profile.

**Request Body:**
```json
{
  "name": "Updated Name",
  "phone": "1234567890",
  "address": "Updated Address",
  "password": "newpassword123" // optional
}
```

**Response:**
```json
{
  "_id": "user_id",
  "name": "Updated Name",
  "phone": "1234567890",
  "address": "Updated Address",
  "token": "new_jwt_token"
}
```

### GET /users/profile/addresses 🔐
Get all shipping addresses for a user.

**Response:**
```json
[
  {
    "_id": "address_id",
    "name": "Recipient Name",
    "phone": "1234567890",
    "pincode": "123456",
    "locality": "Locality",
    "address": "Full Address",
    "city": "City",
    "state": "State"
  }
]
```

### POST /users/profile/addresses 🔐
Add a new shipping address.

**Request Body:**
```json
{
  "name": "Recipient Name",
  "phone": "1234567890",
  "pincode": "123456",
  "locality": "Locality",
  "address": "Full Address",
  "city": "City",
  "state": "State"
}
```

### PUT /users/profile/addresses/:addressId 🔐
Update a shipping address.

**Request Body:** Same as POST /users/profile/addresses

---

## Order Endpoints

### POST /orders 🔐
Create a new order.

**Request Body:**
```json
{
  "orderItems": [
    {
      "name": "Product Name",
      "quantity": 2,
      "price": 99.99,
      "product": "product_id",
      "brand": "Brand Name",
      "type": "Veg"
    }
  ],
  "shippingAddress": {
    "name": "Recipient Name",
    "phone": "1234567890",
    "pincode": "123456",
    "locality": "Locality",
    "address": "Full Address",
    "city": "City",
    "state": "State"
  },
  "totalPrice": 199.98
}
```

**Response:**
```json
{
  "_id": "order_id",
  "user": "user_id",
  "orderItems": [...],
  "shippingAddress": {...},
  "totalPrice": 199.98,
  "status": "Processing",
  "paymentStatus": "Unpaid",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### GET /orders/myorders 🔐
Get current user's orders.

**Response:**
```json
[
  {
    "_id": "order_id",
    "orderItems": [...],
    "shippingAddress": {...},
    "totalPrice": 199.98,
    "status": "Processing",
    "paymentStatus": "Unpaid",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
]
```

### GET /orders 🔐 (Admin Only)
Get all orders.

**Response:** Same format as GET /orders/myorders but includes all orders with user information.

### PUT /orders/:id/status 🔐 (Admin Only)
Update order status.

**Request Body:**
```json
{
  "status": "Processing|Shipped|Delivered|Cancelled",
  "paymentStatus": "Paid|Unpaid"
}
```

### DELETE /orders/:id 🔐 (Admin Only)
Delete an order.

**Response:**
```json
{
  "message": "Order removed"
}
```

---

## Admin Endpoints

### POST /admin/login
Admin login.

**Request Body:**
```json
{
  "email": "admin@example.com",
  "password": "adminpassword"
}
```

**Response:**
```json
{
  "_id": "admin_id",
  "name": "Admin Name",
  "email": "admin@example.com",
  "isAdmin": true,
  "token": "jwt_token"
}
```

### GET /admin/stats 🔐 (Admin Only)
Get dashboard statistics.

**Response:**
```json
{
  "totalProducts": 100,
  "totalOrders": 250,
  "totalRevenue": 15000.50,
  "pendingOrders": 15,
  "lowStockItems": [
    {
      "_id": "product_id",
      "name": "Product Name",
      "stock_quantity": 5,
      "brand": "Brand Name"
    }
  ]
}
```

---

## Error Responses

### Standard Error Format
```json
{
  "message": "Error description"
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden (Admin access required)
- `404` - Not Found
- `500` - Internal Server Error

### Authentication Errors
- `401` - Invalid credentials
- `401` - No token provided
- `401` - Token verification failed
- `403` - Admin access required

### Validation Errors
- `400` - Missing required fields
- `400` - Invalid data format
- `400` - User already exists (registration)
- `400` - Product not found (cart operations)
- `400` - Insufficient stock

---

## Rate Limiting

Currently, there are no rate limits implemented, but it's recommended to implement rate limiting in production environments.

## CORS

The API allows cross-origin requests from all domains. In production, this should be restricted to specific domains.

## Security Notes

1. **JWT Tokens**: Tokens expire in 5 hours
2. **Password Hashing**: Passwords are hashed using bcryptjs with salt rounds
3. **Admin Protection**: Admin routes are protected with both authentication and admin role verification
4. **Input Validation**: All inputs should be validated on both client and server sides