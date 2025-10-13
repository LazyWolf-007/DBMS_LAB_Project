# Architecture Overview

## System Architecture

A.M. Fish Feed follows a modern **MERN Stack** architecture with clear separation of concerns between frontend, backend, and database layers.

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend │    │ Express Backend │    │ MongoDB Database│
│    (Port 5173)   │◄──►│   (Port 5000)   │◄──►│   (Port 27017)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Technology Stack Details

### Frontend Layer
- **React 19** - Modern React with hooks and concurrent features
- **Material-UI (MUI)** - Component library for consistent UI
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API communication
- **Context API** - State management for auth and cart
- **Vite** - Fast build tool and development server

### Backend Layer
- **Node.js** - JavaScript runtime environment
- **Express.js** - Web application framework
- **JWT** - Stateless authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **Mongoose** - MongoDB object modeling

### Database Layer
- **MongoDB** - NoSQL document database
- **Mongoose ODM** - Object Document Mapping

## Application Architecture

### 1. Frontend Architecture

```
src/
├── components/          # Reusable UI components
│   ├── Navbar.jsx      # Main navigation
│   ├── AdminNav.jsx    # Admin navigation
│   └── AdminProtectedRoute.jsx
├── pages/              # Route-specific pages
│   ├── customer/       # Customer-facing pages
│   │   ├── HomePage.jsx
│   │   ├── CartPage.jsx
│   │   ├── ProfilePage.jsx
│   │   └── ...
│   └── admin/          # Admin pages
│       ├── AdminDashboardPage.jsx
│       ├── AdminProductListPage.jsx
│       └── ...
├── context/            # React Context providers
│   ├── AuthContext.jsx # User authentication
│   ├── AdminAuthContext.jsx # Admin authentication
│   └── CartContext.jsx # Shopping cart state
└── assets/             # Static assets
```

#### State Management Pattern
- **Context API** for global state (auth, cart)
- **Local state** with useState for component-specific data
- **Server state** managed through useEffect and Axios

#### Component Hierarchy
```
App
├── Navbar (customer routes only)
├── AdminNav (admin routes only)
└── Routes
    ├── Customer Routes (public/protected)
    └── Admin Routes (admin protected)
```

### 2. Backend Architecture

```
backend/
├── config/
│   └── db.js           # Database connection
├── controllers/        # Business logic
│   ├── userController.js
│   ├── productController.js
│   ├── orderController.js
│   └── adminController.js
├── models/             # Data models
│   ├── userModel.js
│   ├── productModel.js
│   └── orderModel.js
├── routes/             # API endpoints
│   ├── userRoutes.js
│   ├── productRoutes.js
│   ├── orderRoutes.js
│   └── adminRoutes.js
├── middleware/         # Request processing
│   └── authMiddleware.js
└── data/               # Seed data
    ├── products.js
    └── users.js
```

#### MVC Pattern Implementation
- **Models**: MongoDB schemas with Mongoose
- **Views**: JSON API responses (no server-side rendering)
- **Controllers**: Business logic and request handling

#### Middleware Stack
1. **CORS** - Enable cross-origin requests
2. **express.json()** - Parse JSON request bodies
3. **Custom Auth Middleware** - JWT token verification
4. **Route-specific Middleware** - Admin role verification

## Database Schema

### Collections Overview

```
amfishfeed (database)
├── users           # Customer and admin data
├── products        # Product catalog
└── orders          # Order transactions
```

### Detailed Schema Design

#### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,           // User's full name
  phone: String,          // Primary identifier (unique)
  email: String,          // Optional, sparse index
  password: String,       // bcrypt hashed
  isAdmin: Boolean,       // Role-based access
  shippingAddresses: [{   // Array of addresses
    _id: ObjectId,
    name: String,
    phone: String,
    pincode: String,
    locality: String,
    address: String,
    city: String,
    state: String
  }],
  createdAt: Date,
  updatedAt: Date
}
```

#### Products Collection
```javascript
{
  _id: ObjectId,
  name: String,           // Product name
  description: String,    // Detailed description
  price: Number,          // Price in rupees
  image: String,          // Image URL (optional)
  stock_quantity: Number, // Available inventory
  brand: String,          // Product brand
  type: String,           // "Veg", "Non-Veg", "Other"
  createdAt: Date,
  updatedAt: Date
}
```

#### Orders Collection
```javascript
{
  _id: ObjectId,
  user: ObjectId,         // Reference to users collection
  orderItems: [{          // Array of ordered products
    name: String,
    quantity: Number,
    price: Number,
    product: ObjectId,    // Reference to products collection
    brand: String,
    type: String
  }],
  shippingAddress: {      // Delivery address
    name: String,
    phone: String,
    pincode: String,
    locality: String,
    address: String,
    city: String,
    state: String
  },
  totalPrice: Number,     // Total order amount
  status: String,         // "Processing", "Shipped", "Delivered", "Cancelled"
  paymentStatus: String,  // "Paid", "Unpaid"
  createdAt: Date,
  updatedAt: Date
}
```

### Database Relationships

```
Users (1) ──────── (many) Orders
                     │
                     │ (contains)
                     ▼
Products (many) ── (many) OrderItems
```

- **One-to-Many**: User → Orders
- **Many-to-Many**: Products ↔ OrderItems (through Orders)

### Indexing Strategy

```javascript
// Users Collection
db.users.createIndex({ phone: 1 }, { unique: true })
db.users.createIndex({ email: 1 }, { unique: true, sparse: true })

// Products Collection  
db.products.createIndex({ brand: 1 })
db.products.createIndex({ type: 1 })
db.products.createIndex({ name: "text", description: "text" }) // Full-text search

// Orders Collection
db.orders.createIndex({ user: 1 })
db.orders.createIndex({ status: 1 })
db.orders.createIndex({ createdAt: -1 })
```

## Authentication & Authorization

### JWT Token Flow

```
┌─────────────┐   1. Login   ┌─────────────┐
│   Client    │──────────────►│   Server    │
│             │               │             │
│             │◄──────────────│             │
└─────────────┘   2. JWT Token└─────────────┘
       │                              │
       │ 3. API Request               │
       │    (Bearer Token)            │
       ▼                              ▼
┌─────────────┐   4. Verify   ┌─────────────┐
│  Protected  │◄──────────────│    JWT      │
│  Resource   │   5. Response │ Middleware  │
└─────────────┘               └─────────────┘
```

### Authentication Levels
1. **Public Routes**: Products, registration, login
2. **User Protected**: Cart, orders, profile
3. **Admin Protected**: Product management, order management, analytics

### Security Measures
- **Password Hashing**: bcrypt with salt rounds
- **JWT Expiration**: 5-hour token lifetime
- **Role-Based Access**: Admin flag in user model
- **Input Validation**: Server-side validation for all inputs

## API Design Patterns

### RESTful Architecture
```
GET    /api/products      # Get all products
POST   /api/products      # Create product (admin)
GET    /api/products/:id  # Get single product
PUT    /api/products/:id  # Update product (admin)
DELETE /api/products/:id  # Delete product (admin)
```

### Response Format Standardization
```javascript
// Success Response
{
  data: {...},
  message: "Success message"
}

// Error Response  
{
  message: "Error description",
  error: {...} // Development only
}
```

### Status Code Usage
- **200**: Successful GET, PUT
- **201**: Successful POST (creation)
- **400**: Bad request (validation errors)
- **401**: Unauthorized (authentication required)
- **403**: Forbidden (insufficient permissions)
- **404**: Resource not found
- **500**: Internal server error

## Frontend State Management

### Context Structure
```javascript
// AuthContext
{
  user: User | null,
  login: (userData) => void,
  logout: () => void
}

// AdminAuthContext  
{
  admin: Admin | null,
  isLoading: boolean,
  adminLogin: (adminData) => void,
  adminLogout: () => void
}

// CartContext
{
  cart: CartItem[],
  cartItemCount: number,
  addToCart: (product) => void,
  removeFromCart: (productId) => void,
  updateQuantity: (productId, quantity) => void,
  clearCart: () => void
}
```

### Component Communication Patterns
1. **Props**: Parent to child communication
2. **Context**: Global state sharing
3. **Callbacks**: Child to parent communication
4. **Events**: Sibling component communication

## Performance Considerations

### Frontend Optimizations
- **Lazy Loading**: Route-based code splitting
- **Memoization**: React.memo for expensive components
- **Virtual Scrolling**: For large product lists
- **Image Optimization**: Lazy loading and compression

### Backend Optimizations
- **Database Indexing**: Strategic index placement
- **Pagination**: Limit large dataset queries
- **Caching**: Redis for frequently accessed data (future)
- **Connection Pooling**: MongoDB connection management

### Database Optimizations
- **Aggregation Pipelines**: Complex queries optimization
- **Projection**: Select only required fields
- **Compound Indexes**: Multi-field query optimization

## Scalability Architecture

### Horizontal Scaling Options
```
Load Balancer
├── Backend Instance 1
├── Backend Instance 2
└── Backend Instance 3
       │
       ▼
MongoDB Replica Set
├── Primary
├── Secondary 1
└── Secondary 2
```

### Microservices Migration Path
1. **User Service**: Authentication and profile management
2. **Product Service**: Catalog and inventory management
3. **Order Service**: Order processing and management
4. **Notification Service**: Email and SMS notifications

## Security Architecture

### Data Protection
- **Encryption at Rest**: MongoDB encryption
- **Encryption in Transit**: HTTPS/TLS
- **Password Security**: bcrypt hashing
- **Input Sanitization**: Mongoose schema validation

### Access Control
- **JWT Tokens**: Stateless authentication
- **Role-Based Access**: Admin vs. customer permissions
- **Route Protection**: Middleware-based authorization

## Deployment Architecture

### Development Environment
```
Developer Machine
├── Frontend (Vite Dev Server)
├── Backend (Node.js)
└── Database (Local MongoDB)
```

### Production Environment
```
Cloud Infrastructure
├── CDN (Static Assets)
├── Web Server (Frontend)
├── API Server (Backend)
├── Database (MongoDB Atlas)
└── Monitoring & Logging
```

This architecture provides a solid foundation for a scalable, maintainable e-commerce platform with clear separation of concerns and modern development practices.