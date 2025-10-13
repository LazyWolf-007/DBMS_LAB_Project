# A.M. Fish Feed - E-Commerce Platform

## 📋 Table of Contents
- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Documentation](#documentation)
- [Quick Start](#quick-start)
- [Project Structure](#project-structure)

## Project Overview

A.M. Fish Feed is a comprehensive e-commerce platform designed for selling fish feed products. The application provides a complete online shopping experience with separate interfaces for customers and administrators.

### Key Highlights
- **Customer Features**: Product browsing, cart management, order placement, user profiles
- **Admin Features**: Product management, order management, dashboard analytics
- **Authentication**: Secure JWT-based authentication for both customers and admins
- **Responsive Design**: Material-UI based responsive interface
- **Real-time Updates**: Dynamic inventory management and order status tracking

## Features

### Customer Features
- **Product Catalog**: Browse products with filtering by brand and type (Veg/Non-Veg)
- **Shopping Cart**: Add/remove products, quantity management
- **User Authentication**: Registration and login system
- **Order Management**: Place orders, view order history
- **Profile Management**: Update personal information and shipping addresses
- **Search**: Product search functionality

### Admin Features
- **Dashboard**: Overview of sales, orders, and inventory
- **Product Management**: Add, edit, delete products
- **Order Management**: View and update order statuses
- **Inventory Tracking**: Monitor stock levels and low-stock alerts
- **Customer Management**: View customer details and order history

## Technology Stack

### Backend
- **Node.js** with Express.js framework
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **bcryptjs** for password hashing
- **CORS** for cross-origin requests

### Frontend
- **React 19** with modern hooks
- **Material-UI (MUI)** for UI components
- **React Router DOM** for navigation
- **Axios** for API communication
- **Context API** for state management

## Documentation

This project includes comprehensive documentation:

1. **[Setup Guide](./SETUP.md)** - Installation and deployment instructions
2. **[API Documentation](./API.md)** - Complete API reference
3. **[Architecture Overview](./ARCHITECTURE.md)** - System design and database schema
4. **[User Guide](./USER_GUIDE.md)** - How to use the application
5. **[Developer Guide](./DEVELOPER_GUIDE.md)** - Development guidelines and best practices

## Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd redo

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Environment Setup
Create `.env` files in both backend and frontend directories with required variables (see SETUP.md for details).

### Running the Application
```bash
# Start backend (from backend directory)
npm start

# Start frontend (from frontend directory)
npm run dev
```

## Project Structure

```
redo/
├── backend/                 # Node.js/Express backend
│   ├── config/             # Database configuration
│   ├── controllers/        # Route controllers
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── middleware/        # Authentication middleware
│   └── data/              # Seed data
├── frontend/              # React frontend
│   ├── public/            # Static assets
│   └── src/
│       ├── components/    # Reusable components
│       ├── pages/         # Page components
│       ├── context/       # React context providers
│       └── assets/        # Images and styles
└── docs/                  # Documentation
```

## License

This project is licensed under the ISC License.

## Support

For support and questions, please refer to the documentation or create an issue in the repository.