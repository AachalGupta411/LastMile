# 🚚 LastMile - Courier Delivery Optimizer

A comprehensive courier delivery management platform with intelligent routing, real-time tracking, and seamless operations.

## 🌟 Features

### 🔐 Authentication & User Management
- User registration and login with JWT tokens
- Role-based access control (Customer/Admin)
- Secure password encryption
- Automatic session management

### 📦 Delivery Management
- Create and track deliveries with pickup/drop locations
- Real-time status updates (Pending → Out for Delivery → Delivered)
- Delivery history and analytics
- Customer-specific delivery filtering

### 🚚 Intelligent Courier Assignment
- **Multi-factor Scoring Algorithm**: Distance (40%), Vehicle (20%), Priority (20%), Performance (20%)
- **Geospatial Search**: Location-based courier matching using MongoDB 2dsphere
- **Vehicle Optimization**: Match courier vehicle to delivery distance
- **Priority-based Assignment**: Urgent, high, normal, low priority levels
- **Automatic Courier Release**: Release couriers when deliveries complete

### 📍 Location Services
- **Geocoding**: Convert addresses to coordinates using OpenStreetMap
- **Reverse Geocoding**: Convert coordinates back to addresses
- **Distance Calculation**: Haversine formula for accurate distances
- **Geospatial Indexing**: Fast location-based queries

### 📊 Analytics & Dashboard
- **Customer Dashboard**: Personal delivery metrics and trends
- **Admin Dashboard**: System-wide analytics and performance metrics
- **Real-time Metrics**: Live statistics and KPIs
- **Performance Tracking**: Success rates, delivery times, ratings

### 🎨 Modern User Interface
- **Responsive Design**: Mobile-friendly layouts
- **Professional UI**: Modern gradient designs and animations
- **Interactive Elements**: Modals, forms, status updates
- **Role-based Interface**: Different UIs for customers and admins

## 🏗️ Architecture

### Technology Stack
- **Backend**: Node.js + Express.js + MongoDB (Mongoose)
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **Authentication**: JWT tokens with bcrypt
- **Geospatial**: MongoDB 2dsphere indexing
- **External APIs**: OpenStreetMap Nominatim for geocoding

### System Architecture
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (HTML/CSS/JS) │◄──►│   (Node.js)     │◄──►│   (MongoDB)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fr-courier-optimizer-2
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install backend dependencies
   cd backend
   npm install
   ```

3. **Environment Setup**
   ```bash
   # Create .env file in backend directory
   cd backend
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Database Setup**
   ```bash
   # Start MongoDB service
   # Update connection string in backend/config/db.js
   ```

5. **Start the application**
   ```bash
   # Start backend server
   cd backend
   npm start
   
   # Open frontend in browser
   # Navigate to frontend/index.html
   ```

## 📁 Project Structure

```
fr-courier-optimizer-2/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database configuration
│   ├── controllers/
│   │   ├── courierController.js # Courier management
│   │   ├── deliveryController.js# Delivery management
│   │   └── userController.js    # User management
│   ├── middleware/
│   │   └── auth.js              # JWT authentication
│   ├── models/
│   │   ├── courier.js           # Courier data model
│   │   ├── delivery.js          # Delivery data model
│   │   └── users.js             # User data model
│   ├── routes/
│   │   ├── courierRoutes.js     # Courier API routes
│   │   ├── deliveryRoutes.js    # Delivery API routes
│   │   └── userRoutes.js        # User API routes
│   ├── services/
│   │   ├── courierAssignment.js # Courier optimization algorithm
│   │   └── geocoding.js         # Location services
│   ├── index.js                 # Server entry point
│   └── package.json
├── frontend/
│   ├── index.html               # Landing page
│   ├── customer.html           # Customer portal
│   ├── admin.html              # Admin portal
│   ├── login.html              # Login page
│   ├── register.html          # Registration page
│   ├── app.js                  # Main application logic
│   ├── optimizer.js            # Optimization utilities
│   ├── utils.js                # Utility functions
│   └── style.css               # Styling
├── package.json
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /api/register` - User registration
- `POST /api/login` - User login

### Deliveries
- `GET /api/deliveries` - Get all deliveries
- `POST /api/deliveries` - Create new delivery
- `GET /api/deliveries/:id` - Get delivery by ID
- `PUT /api/deliveries/:id` - Update delivery
- `DELETE /api/deliveries/:id` - Delete delivery
- `PATCH /api/deliveries/:id/status` - Update delivery status
- `POST /api/deliveries/geocode` - Geocode address

### Couriers
- `GET /api/couriers` - Get all couriers
- `POST /api/couriers` - Create new courier
- `PATCH /api/couriers/:id/status` - Update courier status
- `DELETE /api/couriers/:id` - Delete courier

## 🧠 Algorithm Details

### Courier Assignment Algorithm
The system uses a sophisticated multi-factor scoring algorithm:

1. **Geospatial Search**: Find couriers within configurable radius
2. **Distance Scoring**: 40% weight for distance to pickup location
3. **Vehicle Suitability**: 20% weight for vehicle type vs delivery distance
4. **Priority Matching**: 20% weight for priority level compatibility
5. **Performance History**: 20% weight for historical performance

### Priority-based Radius
- **Urgent**: 30km max radius
- **High**: 25km max radius
- **Normal**: 15km base radius
- **Low**: 12km max radius

### Vehicle Optimization
- **Bike**: Best for <5km deliveries
- **Scooter**: Best for <10km deliveries
- **Car**: Best for >20km deliveries
- **Truck**: Best for >30km deliveries

## 🔒 Security Features

- JWT-based authentication
- Password encryption with bcrypt
- Role-based access control
- Input validation and sanitization
- Secure API endpoints

## 📊 Performance Features

- MongoDB geospatial indexing for fast location queries
- Efficient courier assignment algorithms
- Real-time status updates
- Optimized database queries with population

## 🎯 Business Value

### For Customers
- Easy delivery booking and tracking
- Real-time status updates
- Personal delivery analytics
- Mobile-responsive interface

### For Administrators
- Complete system oversight
- Courier and delivery management
- Performance analytics
- User management

### For the Business
- Automated courier assignment
- Optimized delivery routing
- Reduced operational costs
- Improved customer satisfaction

## 🚀 Future Enhancements

- Real-time courier tracking with GPS
- Traffic integration for better routing
- Machine learning for predictive analytics
- Mobile application (React Native/Flutter)
- Advanced reporting and business intelligence
- Integration with external logistics providers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Your Name** - *Initial work* - [YourGitHub](https://github.com/yourusername)

## 🙏 Acknowledgments

- OpenStreetMap for geocoding services
- MongoDB for geospatial capabilities
- Express.js community for excellent documentation
- All contributors and testers

---

**LastMile** - *Leading delivery management platform trusted by businesses nationwide* 🚚
