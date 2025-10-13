# User Guide

## Table of Contents
- [Getting Started](#getting-started)
- [Customer Guide](#customer-guide)
- [Admin Guide](#admin-guide)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)

---

## Getting Started

### Accessing the Application
1. Open your web browser
2. Navigate to `http://localhost:5173` (development) or your deployed URL
3. You'll see the A.M. Fish Feed homepage

### Account Types
- **Customer Account**: For browsing and purchasing products
- **Admin Account**: For managing products, orders, and viewing analytics

---

## Customer Guide

### 1. Registration and Login

#### Creating a New Account
1. Click **"Register"** in the top navigation
2. Fill in the registration form:
   - **Name**: Your full name
   - **Phone**: Your mobile number (used as username)
   - **Address**: Your primary address
   - **Password**: Choose a secure password
3. Click **"Register"** to create your account
4. You'll be automatically logged in after successful registration

#### Logging In
1. Click **"Login"** in the top navigation
2. Enter your:
   - **Phone Number**: Your registered mobile number
   - **Password**: Your account password
3. Click **"Login"** to access your account

### 2. Browsing Products

#### Homepage Product Catalog
- **Product Grid**: All products are displayed in a responsive grid layout
- **Product Information**: Each product card shows:
  - Product name and brand
  - Product type (Veg/Non-Veg badge)
  - Description
  - Price
  - Stock quantity
  - "Add to Cart" button (when logged in)

#### Filtering Products
- **Filter by Brand**: Use the brand dropdown to filter products by specific brands
- **Filter by Type**: Filter products by Veg, Non-Veg, or Other categories
- **Combined Filters**: Use both filters together for more specific results

#### Product Details
- **Stock Status**: 
  - Green indicator: Good stock (>10 items)
  - Orange indicator: Low stock (1-10 items)
  - Red indicator: Out of stock (0 items)

### 3. Shopping Cart Management

#### Adding Items to Cart
1. **Login Required**: You must be logged in to add items to cart
2. **Add to Cart**: Click the "Add to Cart" button on any product
3. **Stock Validation**: Items with zero stock cannot be added

#### Viewing Your Cart
1. Click **"Cart"** in the navigation bar
2. **Cart Summary**: View all items, quantities, and total price
3. **Cart Badge**: The navigation shows the number of items in your cart

#### Managing Cart Items
- **Update Quantity**: Use the quantity controls to change item amounts
- **Remove Items**: Click the remove button to delete items from cart
- **Price Calculation**: Total price updates automatically

#### Cart Limitations
- **Stock Constraints**: Cannot add more items than available in stock
- **Login Required**: Cart is only available for logged-in users

### 4. Placing Orders

#### Checkout Process
1. **Access Checkout**: Click "Checkout" from your cart page
2. **Review Order**: Confirm your items and quantities
3. **Shipping Address**: Select or add a delivery address
4. **Order Confirmation**: Review total price and place order

#### Order Status
After placing an order:
- **Processing**: Order has been received and is being prepared
- **Shipped**: Order has been dispatched
- **Delivered**: Order has been successfully delivered
- **Cancelled**: Order has been cancelled

### 5. Profile Management

#### Accessing Your Profile
1. Click **"Profile"** in the navigation bar
2. **Profile Information**: View and edit your personal details

#### Updating Profile Information
1. **Edit Fields**: Modify name, phone, or address
2. **Change Password**: Update your account password
3. **Save Changes**: Click "Update Profile" to save changes

#### Managing Shipping Addresses
1. **View Addresses**: See all your saved shipping addresses
2. **Add Address**: Add new addresses for different delivery locations
3. **Edit Address**: Update existing address information
4. **Default Address**: Your primary address is used by default

### 6. Order History

#### Viewing Your Orders
1. Click **"My Orders"** in the navigation
2. **Order List**: See all your past and current orders
3. **Order Details**: Click on any order to see detailed information

#### Order Information Includes
- Order ID and date
- Items purchased with quantities
- Delivery address
- Order status
- Payment status
- Total amount

---

## Admin Guide

### 1. Admin Login

#### Accessing Admin Panel
1. Use the regular login page
2. Enter admin credentials:
   - **Email**: Your admin email address
   - **Password**: Your admin password
3. You'll be redirected to the admin dashboard

### 2. Admin Dashboard

#### Dashboard Overview
The admin dashboard provides:
- **Total Revenue**: Sum of all delivered orders
- **Total Orders**: Count of all orders in the system
- **Pending Orders**: Orders still being processed
- **Total Products**: Number of products in catalog
- **Low Stock Alerts**: Products with 10 or fewer items

#### Navigation
- **Dashboard**: Overview and statistics
- **Products**: Product management
- **Orders**: Order management

### 3. Product Management

#### Viewing Products
1. Click **"Products"** in the admin navigation
2. **Product Table**: See all products with key information
3. **Product Actions**: Edit or delete products from the table

#### Adding New Products
1. Click **"Add New Product"** button
2. Fill in the product form:
   - **Name**: Product name
   - **Description**: Detailed product description
   - **Price**: Product price in rupees
   - **Stock Quantity**: Number of items available
   - **Brand**: Product brand
   - **Type**: Select Veg, Non-Veg, or Other
   - **Image**: Product image URL (optional)
3. Click **"Add Product"** to save

#### Editing Products
1. Click the **edit icon** next to any product
2. **Update Fields**: Modify any product information
3. **Save Changes**: Click "Update Product" to save changes

#### Deleting Products
1. Click the **delete icon** next to any product
2. **Confirmation**: Confirm deletion in the popup dialog
3. **Permanent Action**: Deleted products cannot be recovered

### 4. Order Management

#### Viewing All Orders
1. Click **"Orders"** in the admin navigation
2. **Order Table**: See all customer orders
3. **Order Details**: View customer information and order items

#### Updating Order Status
1. **Status Dropdown**: Use the dropdown to change order status
2. **Available Statuses**:
   - Processing
   - Shipped
   - Delivered
   - Cancelled
3. **Auto-Save**: Status updates are saved automatically

#### Managing Payment Status
1. **Payment Dropdown**: Update payment status
2. **Options**:
   - Paid
   - Unpaid
3. **Order Tracking**: Keep track of payment and delivery status

#### Order Actions
- **View Details**: See complete order information
- **Update Status**: Change order and payment status
- **Customer Info**: Access customer details and contact information

### 5. Admin Features

#### Customer Management
- **Customer List**: View all registered customers
- **Customer Details**: See customer order history
- **Contact Information**: Access customer phone and address

#### Inventory Management
- **Stock Tracking**: Monitor product stock levels
- **Low Stock Alerts**: Automatic notifications for low inventory
- **Stock Updates**: Update quantities when editing products

#### Analytics and Reporting
- **Revenue Tracking**: Monitor total sales revenue
- **Order Analytics**: Track order volumes and trends
- **Product Performance**: Identify popular products

---

## Troubleshooting

### Common Customer Issues

#### Cannot Add Items to Cart
**Problem**: "Add to Cart" button doesn't work
**Solutions**:
- Ensure you are logged in
- Check if the product is in stock
- Try refreshing the page

#### Login Issues
**Problem**: Cannot log in with correct credentials
**Solutions**:
- Verify phone number format (no spaces or special characters)
- Check password carefully (case-sensitive)
- Try clearing browser cache
- Contact admin if account is locked

#### Orders Not Showing
**Problem**: Order history is empty
**Solutions**:
- Ensure you're logged into the correct account
- Check if orders were placed with this phone number
- Wait a few minutes and refresh the page

### Common Admin Issues

#### Cannot Access Admin Panel
**Problem**: Redirected to regular login instead of admin dashboard
**Solutions**:
- Verify admin email address
- Confirm admin account has `isAdmin: true` in database
- Check admin credentials with system administrator

#### Product Images Not Displaying
**Problem**: Product images show broken links
**Solutions**:
- Verify image URLs are accessible
- Check image URL format (must be valid HTTP/HTTPS)
- Ensure images are publicly accessible

#### Order Status Updates Not Saving
**Problem**: Order status reverts to previous value
**Solutions**:
- Check internet connection
- Verify admin authentication token is valid
- Try logging out and back in

---

## FAQ

### General Questions

**Q: Is registration required to browse products?**
A: No, you can view products without an account. However, you need to register to add items to cart and place orders.

**Q: Can I change my phone number after registration?**
A: Yes, you can update your phone number in your profile settings.

**Q: How do I know if a product is available?**
A: Product availability is shown with color-coded stock indicators and quantity numbers on each product card.

### Account Questions

**Q: I forgot my password. How can I reset it?**
A: Currently, password reset functionality is not implemented. Contact the administrator for assistance.

**Q: Can I have multiple shipping addresses?**
A: Yes, you can add and manage multiple shipping addresses in your profile.

**Q: How do I delete my account?**
A: Account deletion is not currently available through the interface. Contact the administrator for account deletion requests.

### Order Questions

**Q: Can I cancel my order after placing it?**
A: Orders cannot be cancelled directly by customers. Contact the administrator to request order cancellation.

**Q: How do I track my order?**
A: Order status is available in your "My Orders" section. You'll see updates as your order progresses.

**Q: What payment methods are accepted?**
A: The current version shows payment status but doesn't integrate with payment gateways. Contact the business for payment instructions.

### Technical Questions

**Q: Why is the website loading slowly?**
A: Slow loading can be due to internet connection, server load, or browser issues. Try refreshing the page or clearing browser cache.

**Q: Can I use the website on mobile devices?**
A: Yes, the website is fully responsive and works on mobile phones and tablets.

**Q: Which browsers are supported?**
A: The website works on all modern browsers including Chrome, Firefox, Safari, and Edge.

### Admin Questions

**Q: How do I create more admin accounts?**
A: New admin accounts must be created directly in the database with `isAdmin: true`. Contact the technical administrator.

**Q: Can I export order data?**
A: Data export functionality is not currently implemented. Order data can be accessed through the database directly.

**Q: How do I backup product data?**
A: Product data is stored in MongoDB. Regular database backups should be performed by the system administrator.

---

## Contact and Support

### For Customers
- **Technical Issues**: Contact the website administrator
- **Order Issues**: Use the contact information provided at checkout
- **Account Problems**: Contact customer support

### For Admins
- **System Issues**: Contact the technical administrator
- **Database Problems**: Contact the database administrator
- **Feature Requests**: Submit through the appropriate channels

### Emergency Contacts
- **System Down**: Contact hosting provider
- **Data Issues**: Contact database administrator immediately
- **Security Concerns**: Contact system security team

---

## Tips for Best Experience

### For Customers
1. **Keep Profile Updated**: Maintain current address and contact information
2. **Check Stock**: Verify product availability before planning purchases
3. **Save Addresses**: Add frequently used addresses to your profile
4. **Monitor Orders**: Regularly check order status in "My Orders"

### For Admins
1. **Regular Updates**: Keep product information and stock levels current
2. **Monitor Dashboard**: Check dashboard regularly for low stock alerts
3. **Process Orders**: Update order statuses promptly for better customer experience
4. **Backup Data**: Ensure regular backups of important data

This user guide covers all the essential features and functions of the A.M. Fish Feed e-commerce platform. For additional support or feature requests, please contact the appropriate administrator.