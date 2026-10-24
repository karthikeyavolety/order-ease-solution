# Full-Stack E-Commerce Store

live demo link :https://order-ease-solution.karthikeyavolety2103.workers.dev/ 


A modern, fully functional e-commerce platform built with React, Node.js, Express, and MongoDB.

## 📋 Project Overview

This is a production-ready full-stack e-commerce application featuring user authentication, product management, shopping cart, checkout, order processing, and an admin dashboard. The application follows clean architecture principles and includes comprehensive error handling, validation, and security features.

## ✨ Features

### User Features
- **Authentication**: Register, login, logout with JWT tokens
- **Product Browsing**: Search, filter by category, price filtering, sorting
- **Product Details**: Detailed product information, ratings, reviews, related products
- **Shopping Cart**: Add/remove items, adjust quantities, persistent storage
- **Checkout**: Complete order placement with delivery address
- **User Dashboard**: Profile management, order history, wishlist
- **Reviews & Ratings**: Leave product reviews and ratings
- **Responsive Design**: Mobile, tablet, and desktop support

### Admin Features
- **Product Management**: Create, read, update, delete products
- **Order Management**: View and update order status
- **User Management**: View and manage users
- **Analytics**: Dashboard with key metrics
- **Image Upload**: Upload product images via Multer

### Technical Features
- **Security**: Helmet, CORS, JWT authentication, bcrypt password hashing
- **Validation**: Server-side and client-side input validation
- **Error Handling**: Comprehensive error handling across the stack
- **Performance**: Lazy loading, loading skeletons, optimized components
- **Code Quality**: Clean architecture, reusable components, TypeScript

## 📁 Folder Structure

```
e-commerce/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── layouts/       # Layout components
│   │   ├── context/       # React Context API
│   │   ├── hooks/         # Custom hooks
│   │   ├── services/      # API services
│   │   ├── assets/        # Images, icons, fonts
│   │   ├── types/         # TypeScript types
│   │   ├── utils/         # Utility functions
│   │   ├── App.tsx        # Main app component
│   │   └── main.tsx       # Entry point
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
└── server/                 # Node.js Backend
    ├── src/
    │   ├── config/        # Database and app config
    │   ├── controllers/   # Route controllers
    │   ├── middleware/    # Express middleware
    │   ├── models/        # MongoDB models
    │   ├── routes/        # API routes
    │   ├── services/      # Business logic
    │   ├── utils/         # Utility functions
    │   ├── uploads/       # Image uploads
    │   └── server.ts      # Main server file
    ├── .env.example
    ├── package.json
    ├── tsconfig.json
    └── README.md
```

## 🚀 Installation

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB Atlas account

### Clone Repository

```bash
git clone https://github.com/karthikeyavolety/order-ease-solution.git
cd order-ease-solution
```

### Backend Setup

```bash
cd server
npm install
```

### Frontend Setup

```bash
cd client
npm install
```

## 🗄️ MongoDB Setup

1. Create a MongoDB Atlas account at https://www.mongodb.com/cloud/atlas
2. Create a cluster and get your connection string
3. Your connection string will look like:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/dbname?retryWrites=true&w=majority
   ```

## 🔐 Environment Variables

### Backend (.env in server folder)

```env
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_min_32_chars_long
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### Frontend (.env in client folder)

```env
VITE_API_BASE_URL=http://localhost:5000
```

## 📦 Running the Application

### Start Backend Server

```bash
cd server
npm run dev
```

Server will run on `http://localhost:5000`

### Start Frontend Development Server

```bash
cd client
npm run dev
```

Frontend will run on `http://localhost:5173`

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update profile (protected)
- `POST /api/auth/change-password` - Change password (protected)

### Products
- `GET /api/products` - Get all products with filters
- `GET /api/products/:id` - Get product details
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/:id` - Update product (admin only)
- `DELETE /api/products/:id` - Delete product (admin only)
- `GET /api/products/categories` - Get all categories

### Cart
- `GET /api/cart` - Get user cart (protected)
- `POST /api/cart` - Add item to cart (protected)
- `PUT /api/cart/:itemId` - Update cart item (protected)
- `DELETE /api/cart/:itemId` - Remove from cart (protected)
- `DELETE /api/cart` - Clear cart (protected)

### Orders
- `POST /api/orders` - Create order (protected)
- `GET /api/orders` - Get user orders (protected)
- `GET /api/orders/admin/all` - Get all orders (admin only)
- `GET /api/orders/:id` - Get order details (protected)
- `PUT /api/orders/:id` - Update order status (admin only)

### Reviews
- `POST /api/reviews` - Create review (protected)
- `GET /api/reviews/:productId` - Get product reviews

### Users (Admin)
- `GET /api/users` - Get all users (admin only)
- `PUT /api/users/:id` - Update user (admin only)
- `DELETE /api/users/:id` - Delete user (admin only)

## 🎨 Design

### Color Palette
- **Primary**: #2563EB (Blue)
- **Secondary**: #0F172A (Dark Navy)
- **Background**: #F8FAFC (Light Gray)
- **Cards**: White with shadow

### Responsive Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

## 🔒 Security Features

- JWT token-based authentication
- bcrypt password hashing
- Helmet.js for security headers
- CORS protection
- Input validation and sanitization
- Protected routes and endpoints
- HTTP-only cookies for tokens

## 📚 Database Models

### User
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  address: String,
  role: String ("user" or "admin"),
  createdAt: Date,
  updatedAt: Date
}
```

### Product
```javascript
{
  title: String,
  description: String,
  category: String,
  brand: String,
  price: Number,
  discount: Number,
  stock: Number,
  rating: Number,
  images: [String],
  specifications: Object,
  createdAt: Date,
  updatedAt: Date
}
```

### Order
```javascript
{
  user: ObjectId,
  items: [{
    product: ObjectId,
    quantity: Number,
    price: Number
  }],
  total: Number,
  tax: Number,
  shipping: Number,
  shippingAddress: Object,
  paymentStatus: String,
  orderStatus: String,
  createdAt: Date
}
```

## 🚀 Deployment

### Deploy Backend (Heroku/Railway/Render)

1. Create account on your chosen platform
2. Connect your GitHub repository
3. Add environment variables
4. Deploy

### Deploy Frontend (Vercel/Netlify)

1. Build the frontend: `npm run build`
2. Connect to Vercel/Netlify
3. Set `VITE_API_BASE_URL` environment variable
4. Deploy

## 📝 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Created as part of CodeAlpha Full Stack Development Internship

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

**Built with ❤️ for CodeAlpha**
