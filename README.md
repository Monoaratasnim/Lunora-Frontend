# Lunora — Modern E-Commerce Platform

Lunora is a full-stack e-commerce web application built with React and Express.js. It provides a complete shopping experience for customers and a dedicated admin dashboard for managing products and categories.

The project includes authentication, product browsing, shopping cart, checkout, order management, product reviews, and admin catalog management.

---

## 🌐 Live Demo

### Frontend
https://lunora-frontend.vercel.app

### Backend API
https://lunora-backend-six.vercel.app

### GitHub

Frontend:
https://github.com/Monoaratasnim/Lunora-Frontend

Backend:
https://github.com/Monoaratasnim/Lunora-Backend

---

## 👨‍💻 Admin Access

Use the following seeded admin account to access the Admin Dashboard:

**Email:**  
`admin@example.com`

**Password:**  
`Admin@12345`

> Admin users can manage categories and products from the Admin Dashboard.
>
> Admin accounts cannot purchase products or use the customer shopping/cart flow.

---

# ✨ Features

## 👤 Authentication

- Customer registration
- Customer login
- Admin login
- JWT-based authentication
- Password hashing with bcrypt
- Persistent authentication using localStorage
- Current-user authentication check
- Logout
- Protected routes
- Role-based authorization
- Admin-only access control

---

# 🛍️ Customer Features

## Home Page

- Modern responsive landing page
- Hero section
- Featured products
- Product categories
- Promotional sections
- Store benefits
- Responsive design for desktop, tablet, and mobile

## Product Browsing

- View all active products
- Product search
- Category filtering
- Product cards
- Product pricing
- Stock availability
- Product details
- Product category information
- Responsive product grid

## Product Details

Customers can view:

- Product name
- Product image
- Product description
- Price
- Stock quantity
- Category
- SKU
- Product rating/reviews
- Quantity selector
- Add to Cart

---

# 🛒 Shopping Cart

Customers can:

- Add products to cart
- Increase product quantity
- Decrease product quantity
- Remove products
- View cart item count
- View individual item totals
- View cart subtotal
- Continue shopping
- Proceed to checkout

The cart is persisted using browser localStorage.

---

# 📦 Checkout

Customers can:

- Review cart items
- Enter shipping address
- Enter city
- Enter state
- Enter ZIP/postal code
- Enter country
- Review order summary
- Place an order

After successful checkout:

- The order is created through the backend API
- Product stock is reduced automatically
- Cart is cleared
- Customer is redirected to My Orders

---

# 📋 My Orders

Authenticated customers can view their orders.

Each order displays:

- Order number
- Order date
- Order status
- Order total
- Ordered products
- Product quantities

Supported order statuses include:

- PENDING
- PROCESSING
- SHIPPED
- DELIVERED
- CANCELLED

---

# ⭐ Product Reviews

Customers can:

- View product reviews
- Submit reviews for purchased products
- Select a rating from 1–5
- Add review comments
- View reviewer information
- View review dates

The backend validates review creation and prevents unauthorized review submissions.

Guests can view reviews but must log in to submit one.

---

# 👑 Admin Dashboard

The Admin Dashboard is available only to users with the `ADMIN` role.

Admins can:

## Dashboard Statistics

View:

- Total products
- Active products
- Total categories
- Total inventory units

## Category Management

Admins can:

- View categories
- Create categories
- Manage category information
- Soft-delete categories

## Product Management

Admins can:

- View products
- Create products
- Update products
- Delete products using soft delete
- Set product price
- Set stock quantity
- Assign categories
- Set product status
- Manage product information

## Admin Authorization

Customer accounts cannot access admin-only APIs.

Admin-only operations return an authorization error when attempted by customers.

---

# 🔐 Authorization

Lunora uses role-based authorization.

### CUSTOMER

Customers can:

- Browse products
- View product details
- Add products to cart
- Checkout
- Create orders
- View their own orders
- Create eligible product reviews
- View reviews

Customers cannot:

- Create categories
- Create products
- Access admin dashboard APIs
- Manage catalog data

### ADMIN

Admins can:

- Access Admin Dashboard
- Create categories
- Create products
- Manage catalog data
- Update order status

Admins are restricted from using the customer purchasing flow.

---

# 🏗️ Technology Stack

## Frontend

- React
- Vite
- JavaScript
- React Router
- CSS
- Fetch API
- LocalStorage
- Responsive Design

## Backend

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT
- bcrypt
- Zod
- CORS
- dotenv

## Database

- PostgreSQL
- Prisma ORM

---

# 📁 Frontend Structure

```text
Client/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── ProductCard.jsx
│   │   ├── StarRating.jsx
│   │   └── Loading.jsx
│   │
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Products.jsx
│   │   ├── ProductDetails.jsx
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   ├── MyOrders.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   └── Admin.jsx
│   │
│   ├── App.jsx
│   ├── api.js
│   ├── auth.jsx
│   ├── cart.jsx
│   ├── ProtectedRoute.jsx
│   ├── styles.css
│   └── utils.js
│
├── .env
├── package.json
└── vite.config.js