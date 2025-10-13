# Developer Guide

## Table of Contents
- [Development Environment](#development-environment)
- [Code Structure](#code-structure)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Contributing Guidelines](#contributing-guidelines)
- [Deployment](#deployment)

---

## Development Environment

### Prerequisites
- Node.js (v14+)
- MongoDB (v4.4+)
- Git
- VS Code (recommended)

### Recommended VS Code Extensions
```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-json",
    "mongodb.mongodb-vscode",
    "humao.rest-client"
  ]
}
```

### Environment Setup
1. Fork and clone the repository
2. Install dependencies for both frontend and backend
3. Set up environment variables
4. Start development servers

```bash
# Backend setup
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev

# Frontend setup  
cd frontend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

---

## Code Structure

### Project Organization
```
redo/
├── backend/                 # Express.js API server
│   ├── config/             # Configuration files
│   ├── controllers/        # Route handlers
│   ├── middleware/         # Express middleware
│   ├── models/            # Mongoose schemas
│   ├── routes/            # API route definitions
│   ├── data/              # Seed data and fixtures
│   └── utils/             # Utility functions
├── frontend/              # React application
│   ├── public/            # Static assets
│   └── src/
│       ├── components/    # Reusable UI components
│       ├── pages/         # Route components
│       ├── context/       # React context providers
│       ├── hooks/         # Custom React hooks
│       ├── services/      # API service functions
│       ├── utils/         # Utility functions
│       └── constants/     # Application constants
└── docs/                  # Project documentation
```

### Backend Architecture

#### Controllers Pattern
```javascript
// controllers/productController.js
const asyncHandler = require('express-async-handler');
const Product = require('../models/productModel');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  // Implementation
});

module.exports = { getProducts };
```

#### Model Pattern
```javascript
// models/productModel.js
const mongoose = require('mongoose');

const productSchema = mongoose.Schema({
  // Schema definition
}, {
  timestamps: true,
});

module.exports = mongoose.model('Product', productSchema);
```

#### Route Pattern
```javascript
// routes/productRoutes.js
const express = require('express');
const router = express.Router();
const { getProducts } = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(getProducts).post(protect, admin, createProduct);

module.exports = router;
```

### Frontend Architecture

#### Component Structure
```jsx
// components/ProductCard/ProductCard.jsx
import React from 'react';
import { Card, CardContent, Button } from '@mui/material';
import './ProductCard.css';

const ProductCard = ({ product, onAddToCart }) => {
  return (
    <Card>
      {/* Component implementation */}
    </Card>
  );
};

export default ProductCard;
```

#### Context Pattern
```jsx
// context/AuthContext.jsx
import { createContext, useContext, useReducer } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  // Provider implementation
};
```

#### Custom Hooks
```jsx
// hooks/useApi.js
import { useState, useEffect } from 'react';
import axios from 'axios';

export const useApi = (url) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // API call implementation
  }, [url]);

  return { data, loading, error };
};
```

---

## Development Workflow

### Git Workflow
```bash
# 1. Create feature branch
git checkout -b feature/add-product-search

# 2. Make changes and commit
git add .
git commit -m "feat: add product search functionality"

# 3. Push and create PR
git push origin feature/add-product-search
```

### Commit Message Convention
Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new feature
fix: bug fix
docs: documentation changes
style: formatting changes
refactor: code refactoring
test: adding tests
chore: maintenance tasks
```

### Branch Naming Convention
- `feature/feature-name` - New features
- `fix/bug-name` - Bug fixes
- `hotfix/critical-fix` - Critical production fixes
- `docs/update-readme` - Documentation updates

### Development Process
1. **Planning**: Create issue or discuss feature
2. **Branch**: Create feature branch from main
3. **Develop**: Implement changes with tests
4. **Review**: Submit pull request for code review
5. **Test**: Ensure all tests pass
6. **Merge**: Merge approved changes to main
7. **Deploy**: Deploy to staging/production

---

## Coding Standards

### Backend Standards

#### File Naming
- Controllers: `userController.js`
- Models: `userModel.js`
- Routes: `userRoutes.js`
- Middleware: `authMiddleware.js`

#### Code Style
```javascript
// Use meaningful variable names
const getUserById = async (userId) => {
  try {
    const user = await User.findById(userId);
    return user;
  } catch (error) {
    throw new Error(`User not found: ${error.message}`);
  }
};

// Use destructuring
const { name, email, password } = req.body;

// Use async/await over promises
const createUser = async (userData) => {
  const user = await User.create(userData);
  return user;
};
```

#### Error Handling
```javascript
// Use express-async-handler
const asyncHandler = require('express-async-handler');

const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({});
  res.json(users);
});

// Custom error responses
if (!user) {
  res.status(404);
  throw new Error('User not found');
}
```

### Frontend Standards

#### Component Structure
```jsx
// Component file structure
import React, { useState, useEffect } from 'react';
import { material-ui-imports } from '@mui/material';
import { local-imports } from './local-files';

const ComponentName = ({ prop1, prop2 }) => {
  // Hooks at the top
  const [state, setState] = useState(initialState);
  
  // Event handlers
  const handleClick = () => {
    // Handler implementation
  };
  
  // Effects
  useEffect(() => {
    // Effect implementation
  }, [dependencies]);
  
  // Render
  return (
    <div>
      {/* JSX */}
    </div>
  );
};

export default ComponentName;
```

#### State Management
```jsx
// Use Context for global state
const AuthContext = createContext();

// Use local state for component-specific data
const [loading, setLoading] = useState(false);

// Use reducers for complex state logic
const [state, dispatch] = useReducer(reducer, initialState);
```

#### Styling Guidelines
```jsx
// Use Material-UI sx prop for styling
<Box sx={{ 
  display: 'flex', 
  flexDirection: 'column', 
  gap: 2 
}}>

// Use theme for consistent styling
<Typography 
  variant="h6" 
  sx={{ 
    color: theme.palette.primary.main,
    mb: 2 
  }}
>
```

### Database Standards

#### Schema Design
```javascript
const userSchema = mongoose.Schema({
  // Use descriptive field names
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  // Include validation
  phone: {
    type: String,
    required: true,
    match: [/^\d{10}$/, 'Please enter a valid phone number'],
  },
  // Use enums for limited options
  role: {
    type: String,
    enum: ['customer', 'admin'],
    default: 'customer',
  },
}, {
  timestamps: true, // Always include timestamps
});
```

#### Query Patterns
```javascript
// Use projection for performance
const users = await User.find({}, 'name email phone');

// Use aggregation for complex queries
const stats = await Order.aggregate([
  { $match: { status: 'delivered' } },
  { $group: { _id: null, total: { $sum: '$totalPrice' } } }
]);

// Use indexes for frequently queried fields
userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
```

---

## Testing Guidelines

### Backend Testing

#### Unit Tests
```javascript
// tests/controllers/userController.test.js
const request = require('supertest');
const app = require('../../app');
const User = require('../../models/userModel');

describe('User Controller', () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  test('should create a new user', async () => {
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    };

    const response = await request(app)
      .post('/api/users/register')
      .send(userData)
      .expect(201);

    expect(response.body.name).toBe(userData.name);
  });
});
```

#### Integration Tests
```javascript
// tests/integration/auth.test.js
describe('Authentication Flow', () => {
  test('should register, login, and access protected route', async () => {
    // Register user
    const registerResponse = await request(app)
      .post('/api/users/register')
      .send(userData);

    // Login user
    const loginResponse = await request(app)
      .post('/api/users/login')
      .send({ email: userData.email, password: userData.password });

    const token = loginResponse.body.token;

    // Access protected route
    await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
  });
});
```

### Frontend Testing

#### Component Tests
```jsx
// components/__tests__/ProductCard.test.jsx
import { render, screen, fireEvent } from '@testing-library/react';
import ProductCard from '../ProductCard';

describe('ProductCard', () => {
  const mockProduct = {
    _id: '1',
    name: 'Test Product',
    price: 99.99,
    stock_quantity: 10
  };

  test('renders product information', () => {
    render(<ProductCard product={mockProduct} />);
    
    expect(screen.getByText('Test Product')).toBeInTheDocument();
    expect(screen.getByText('₹99.99')).toBeInTheDocument();
  });

  test('calls onAddToCart when button clicked', () => {
    const mockAddToCart = jest.fn();
    render(
      <ProductCard 
        product={mockProduct} 
        onAddToCart={mockAddToCart} 
      />
    );
    
    fireEvent.click(screen.getByText('Add to Cart'));
    expect(mockAddToCart).toHaveBeenCalledWith(mockProduct);
  });
});
```

#### Context Tests
```jsx
// context/__tests__/AuthContext.test.jsx
import { renderHook, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../AuthContext';

describe('AuthContext', () => {
  test('should login user', () => {
    const wrapper = ({ children }) => (
      <AuthProvider>{children}</AuthProvider>
    );

    const { result } = renderHook(() => useAuth(), { wrapper });

    act(() => {
      result.current.login({
        _id: '1',
        name: 'Test User',
        token: 'test-token'
      });
    });

    expect(result.current.user).toBeTruthy();
    expect(result.current.user.name).toBe('Test User');
  });
});
```

### Test Commands
```bash
# Backend tests
cd backend
npm test                    # Run all tests
npm test -- --watch        # Run tests in watch mode
npm test -- --coverage     # Run tests with coverage

# Frontend tests
cd frontend  
npm test                    # Run all tests
npm test -- --coverage     # Run tests with coverage
npm run test:ui            # Run tests with UI
```

---

## Contributing Guidelines

### Pull Request Process
1. **Issue First**: Create or reference an issue
2. **Branch**: Create feature branch from main
3. **Implement**: Make changes with tests
4. **Test**: Ensure all tests pass
5. **Document**: Update documentation if needed
6. **PR**: Submit pull request with description
7. **Review**: Address feedback from reviewers
8. **Merge**: Approved PRs are merged to main

### PR Template
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Screenshots (if applicable)

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Tests added/updated
```

### Code Review Guidelines

#### What to Look For
- **Functionality**: Does the code work as intended?
- **Performance**: Are there any performance issues?
- **Security**: Are there security vulnerabilities?
- **Maintainability**: Is the code easy to understand and modify?
- **Testing**: Are there adequate tests?

#### Review Checklist
- [ ] Code follows project standards
- [ ] Tests are comprehensive
- [ ] Documentation is updated
- [ ] No console.log statements in production code
- [ ] Error handling is appropriate
- [ ] Security best practices followed

---

## Deployment

### Development Deployment
```bash
# Backend
cd backend
npm run dev

# Frontend
cd frontend
npm run dev
```

### Production Build
```bash
# Backend
cd backend
npm install --production
npm start

# Frontend
cd frontend
npm run build
npm run preview
```

### Environment Configuration

#### Backend `.env`
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://localhost:27017/amfishfeed
JWT_SECRET=your-super-secret-key
```

#### Frontend `.env`
```env
VITE_API_URL=https://api.yourdomain.com/api
VITE_NODE_ENV=production
```

### Deployment Checklist
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] SSL certificates installed
- [ ] CORS origins configured
- [ ] Error monitoring setup
- [ ] Backup strategy implemented
- [ ] Performance monitoring enabled

### Docker Deployment (Optional)
```dockerfile
# Backend Dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

```dockerfile
# Frontend Dockerfile
FROM node:16-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### CI/CD Pipeline (GitHub Actions)
```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - run: npm ci
      - run: npm test
```

---

## Additional Resources

### Documentation
- [React Documentation](https://reactjs.org/)
- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Material-UI Documentation](https://mui.com/)

### Tools
- [Postman](https://www.postman.com/) - API testing
- [MongoDB Compass](https://www.mongodb.com/products/compass) - Database GUI
- [React DevTools](https://react-devtools-tutorial.vercel.app/) - React debugging

### Best Practices
- [JavaScript Style Guide](https://github.com/airbnb/javascript)
- [React Best Practices](https://reactjs.org/docs/thinking-in-react.html)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)

This developer guide provides comprehensive information for anyone looking to contribute to or maintain the A.M. Fish Feed project. Follow these guidelines to ensure consistent, high-quality code contributions.