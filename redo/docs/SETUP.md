# Setup and Installation Guide

## Prerequisites

Before setting up the A.M. Fish Feed application, ensure you have the following installed:

### Required Software
- **Node.js** (v14.0.0 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **npm** (comes with Node.js) or **yarn** package manager
- **Git** for version control

### System Requirements
- **RAM**: Minimum 4GB (8GB recommended)
- **Disk Space**: At least 1GB free space
- **OS**: Windows 10+, macOS 10.14+, or Linux (Ubuntu 18.04+)

## Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd redo
```

### 2. Backend Setup

#### Navigate to Backend Directory
```bash
cd backend
```

#### Install Dependencies
```bash
npm install
```

#### Environment Configuration
Create a `.env` file in the `backend` directory:

```bash
touch .env
```

Add the following environment variables to `.env`:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/amfishfeed
# or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/amfishfeed

# JWT Secret (Generate a secure random string)
JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random

# Server Port
PORT=5000

# Node Environment
NODE_ENV=development
```

#### MongoDB Setup

**Option 1: Local MongoDB**
1. Install MongoDB Community Edition
2. Start MongoDB service:
   ```bash
   # On macOS with Homebrew
   brew services start mongodb/brew/mongodb-community
   
   # On Ubuntu
   sudo systemctl start mongod
   
   # On Windows
   # Start MongoDB as a Windows Service or run mongod.exe
   ```

**Option 2: MongoDB Atlas (Cloud)**
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get your connection string and replace `MONGODB_URI` in `.env`

#### Seed Database (Optional)
To populate the database with sample data:

```bash
node seed.js
```

### 3. Frontend Setup

#### Navigate to Frontend Directory
```bash
cd ../frontend
```

#### Install Dependencies
```bash
npm install
```

#### Environment Configuration
Create a `.env` file in the `frontend` directory:

```bash
touch .env
```

Add the following environment variables to `.env`:

```env
# API Base URL
VITE_API_URL=http://localhost:5000/api

# App Environment
VITE_NODE_ENV=development
```

## Running the Application

### Development Mode

#### Start Backend Server
```bash
# From the backend directory
cd backend
npm start
```

The backend server will start on `http://localhost:5000`

#### Start Frontend Development Server
```bash
# From the frontend directory (in a new terminal)
cd frontend
npm run dev
```

The frontend will start on `http://localhost:5173` (or the next available port)

### Production Mode

#### Backend Production Build
```bash
cd backend
npm install --production
NODE_ENV=production npm start
```

#### Frontend Production Build
```bash
cd frontend
npm run build
npm run preview
```

## Database Configuration

### Schema Initialization

The application will automatically create the required collections when you first run it. The main collections are:

- `users` - Customer and admin user data
- `products` - Product catalog
- `orders` - Order information

### Creating an Admin User

To create an admin user, you need to manually add a user to the database with `isAdmin: true`. You can do this through MongoDB Compass, MongoDB Shell, or by running this script:

```javascript
// Add this to a file called createAdmin.js in the backend directory
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/userModel');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    const adminExists = await User.findOne({ email: 'admin@amfishfeed.com' });
    if (adminExists) {
      console.log('Admin user already exists');
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    const admin = await User.create({
      name: 'Admin User',
      phone: '9999999999',
      email: 'admin@amfishfeed.com',
      password: hashedPassword,
      isAdmin: true,
      shippingAddresses: [{
        name: 'Admin User',
        phone: '9999999999',
        address: 'Admin Address',
        pincode: '000000',
        locality: 'Admin Locality',
        city: 'Admin City',
        state: 'Admin State'
      }]
    });

    console.log('Admin user created:', admin.email);
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();
```

Run the script:
```bash
node createAdmin.js
```

## Verification

### Backend Verification
1. Open `http://localhost:5000` in your browser
2. You should see: `{"message": "API is running..."}`

### Frontend Verification
1. Open `http://localhost:5173` in your browser
2. You should see the A.M. Fish Feed homepage

### API Testing
Test the API endpoints using tools like:
- **Postman** - [Download](https://www.postman.com/downloads/)  
- **Insomnia** - [Download](https://insomnia.rest/download)
- **curl** commands
- **Thunder Client** (VS Code extension)

Example API test:
```bash
curl http://localhost:5000/api/products
```

## Troubleshooting

### Common Issues

#### MongoDB Connection Issues
```
Error: MongoNetworkError: failed to connect to server
```
**Solutions:**
- Ensure MongoDB is running
- Check MongoDB URI in `.env`
- Verify network connectivity for MongoDB Atlas

#### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solutions:**
- Change PORT in backend `.env` file
- Kill the process using the port: `lsof -ti:5000 | xargs kill -9`

#### Module Not Found Errors
```
Error: Cannot find module 'express'
```
**Solutions:**
- Run `npm install` in the respective directory
- Delete `node_modules` and `package-lock.json`, then run `npm install`

#### CORS Issues
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solutions:**
- Ensure backend CORS is configured properly
- Check if backend server is running
- Verify API URL in frontend `.env`

#### JWT Token Issues
```
Error: jwt malformed
```
**Solutions:**
- Clear localStorage in browser
- Check JWT_SECRET in backend `.env`
- Ensure consistent token format

### Environment-Specific Issues

#### Windows
- Use `set` instead of `export` for environment variables
- Use `cmd` or PowerShell instead of bash
- Install windows-build-tools if native modules fail: `npm install --global windows-build-tools`

#### macOS
- Install Xcode Command Line Tools: `xcode-select --install`
- Use Homebrew for package management

#### Linux
- Install build essentials: `sudo apt-get install build-essential`
- Ensure Python is available for native modules

## Development Tools

### Recommended VS Code Extensions
- **ES7+ React/Redux/React-Native snippets**
- **Prettier - Code formatter**
- **ESLint**
- **MongoDB for VS Code**
- **REST Client** (for API testing)

### Browser DevTools
- **React Developer Tools** - [Chrome](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi) | [Firefox](https://addons.mozilla.org/en-US/firefox/addon/react-devtools/)

## Next Steps

After successful installation:

1. **Read the [User Guide](./USER_GUIDE.md)** to understand how to use the application
2. **Review the [API Documentation](./API.md)** for backend integration
3. **Check the [Architecture Overview](./ARCHITECTURE.md)** to understand the system design
4. **Explore the [Developer Guide](./DEVELOPER_GUIDE.md)** for contributing guidelines

## Getting Help

If you encounter issues not covered in this guide:

1. Check the console logs for error messages
2. Review the [Troubleshooting](#troubleshooting) section
3. Ensure all prerequisites are properly installed
4. Verify environment variables are correctly configured
5. Test individual components separately (backend, frontend, database)

## Security Notes for Production

When deploying to production:

1. **Change default passwords and secrets**
2. **Use environment-specific `.env` files**
3. **Enable MongoDB authentication**
4. **Configure proper CORS origins**
5. **Use HTTPS for all communications**
6. **Implement rate limiting**
7. **Set up proper logging and monitoring**