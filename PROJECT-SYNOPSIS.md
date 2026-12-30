# Project Synopsis

## Foodie — MERN Stack Food Ordering Website

**Submitted by:** [Student Name]  
**Enrollment/Roll No.:** [Roll Number]  
**Programme/Department:** [Programme and Department]  
**Institution:** [College/University Name]  
**Project Guide:** [Guide Name]  
**Academic Year:** [Academic Year]

## 1. Abstract

Foodie is a responsive web application for browsing and ordering food online. Customers can create an account, explore food categories, search and sort menu items, manage a shopping cart, place Cash on Delivery orders, and track order status. Administrators can manage menu items and categories, review customers and orders, update order status, and view dashboard statistics.

The application uses React.js and Tailwind CSS for the user interface, Express.js and Node.js for REST APIs, and MongoDB Atlas with Mongoose for persistent data. Passwords are hashed with bcryptjs. Authentication uses JSON Web Tokens in HTTP-only cookies, and role-based middleware restricts administrative functions.

## 2. Introduction

Online food ordering systems let customers view a restaurant’s menu and submit orders without needing to call or visit the restaurant. Foodie brings these tasks together in a web application with a customer-facing ordering experience and an administrative workspace. The application is designed to work across desktop and mobile screens and can be deployed as a Node.js web app with MongoDB Atlas as the cloud database.

## 3. Problem Statement

Manual food ordering can require customers and staff to coordinate menu information, quantities, delivery details, and order progress through separate channels. This can make it difficult to keep menu availability current, record customer orders consistently, and provide clear status updates. Foodie provides a centralized web system for menu browsing, cart management, order placement, and administrative order handling.

## 4. Objectives

- Provide a modern, responsive food ordering interface.
- Organize food items by categories and support menu search and price sorting.
- Allow customers to register, sign in, manage a cart, and place COD orders.
- Store customer orders and make order history and status available to customers.
- Provide administrators with tools to manage foods, categories, customers, and orders.
- Protect credentials and administrative APIs with password hashing, JWT authentication, and role checks.
- Use MongoDB Atlas for cloud database storage and prepare the project for Node.js hosting.

## 5. Proposed System

Customers use the React frontend to browse available menu items and add them to a persistent cart. During checkout, the customer supplies delivery details and selects Cash on Delivery. The backend validates the request, records an order with a copy of the ordered item details and prices, updates inventory, and clears the cart. Customers can later view their orders and their current status.

Administrators sign in through a protected route. The admin dashboard displays summary statistics and recent orders. Administrative tools support food creation, editing and hiding, category management, customer access management, and order status updates. Cancelling an order restores its item quantities to stock.

## 6. Main Modules

### Customer module

- Account registration, login, and logout
- Profile data and authenticated session
- Food category browsing, search, and price sorting
- Persistent cart and quantity management
- Delivery information and Cash on Delivery checkout
- Order history and order status viewing

### Administrator module

- Secure administrator login and role-protected access
- Dashboard summary for users, foods, orders, and revenue
- Food create, edit, and hide operations
- Category create, edit, and delete operations
- Customer account activation management
- Order review and status updates

### Backend and database module

- REST API routes for authentication, foods, categories, cart, orders, and administration
- Request validation and centralized error handling
- Mongoose models for users, administrators, foods, categories, carts, and orders
- MongoDB Atlas connection configuration through environment variables

## 7. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, React Router, Axios, Context API, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | bcryptjs, JSON Web Tokens, HTTP-only cookies |
| Deployment target | Hostinger Node.js Web App, subject to account plan and quota |

## 8. Database Design

- **User:** name, email, password hash, phone, role, active state, timestamps
- **Admin:** administrator identity, email, password hash, role, active state, timestamps
- **Category:** name, unique slug, description, timestamps
- **Food:** category reference, name, slug, description, price, image URL, stock, availability, featured state
- **Cart:** customer reference and food/quantity entries
- **Order:** customer reference, delivery details, COD payment method, item snapshots, total, status, timestamps

## 9. Security and Validation

Passwords are hashed using bcryptjs. Successful logins receive a signed JWT stored in an HTTP-only, same-site cookie. Protected API middleware checks authentication and administrator role before allowing privileged operations. Authentication requests are rate limited, request bodies are size limited, and server configuration is kept in environment variables rather than frontend code.

## 10. Development and Testing

The application is developed as a single-origin React and Express project. Vite serves the frontend during development and proxies API requests to Express. The production build is served by Express. Verification covers database health, page loading, administrator authentication, JWT cookie handling, role restrictions, customer registration and login, menu endpoints, cart operations, checkout, order history, order cancellation, and stock restoration.

## 11. Scope and Limitations

The project supports COD ordering and administrative order tracking. Online payment processing, real-time WebSocket tracking, delivery-provider integration, and image-upload storage are outside the current scope. Food images are referenced by HTTPS URLs. A real menu must be added through the admin interface or seeded into the database before customers can place normal orders.

## 12. Deployment Plan

The React frontend is built with Vite and served by the Express application. The Node.js server connects to MongoDB Atlas using a server-side `MONGODB_URI`. Hostinger deployment requires a plan that offers Node.js Web App hosting and sufficient website quota. Production secrets are configured in the hosting environment and are not placed in the browser bundle.

## 13. Conclusion

Foodie provides an integrated platform for online food menu browsing and COD order management. It combines a responsive React interface, a RESTful Express backend, MongoDB persistence, authenticated customer sessions, and role-protected administrative tools. The project demonstrates a complete MERN application workflow from menu management through customer checkout and order tracking.
