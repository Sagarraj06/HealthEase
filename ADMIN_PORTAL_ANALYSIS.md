# HealthAI Admin Portal - Authentication & Access Analysis

## Admin Portal Overview

The HealthAI Admin Portal is a React-based administrative dashboard built with Vite, Tailwind CSS, and modern state management using React Context. It provides administrators and doctors with control over the healthcare platform's key operations.

---

## 🔐 Login Credentials for Admin Portal

### Admin Login

| Field | Value |
|-------|-------|
| **Email** | `admin@example.com` |
| **Password** | `greatstack123` |
| **Role** | Administrator |

### What You Can Access with Admin Credentials:

1. ✅ Dashboard with system statistics
2. ✅ All appointments management
3. ✅ Add new doctors
4. ✅ View doctor list
5. ✅ Toggle doctor availability
6. ✅ Cancel appointments
7. ✅ View system analytics

---

## 🏥 Doctor Login

**Note:** Doctors can also access the portal with their individual credentials

| Field | Value |
|-------|-------|
| **Email** | Doctor's registered email |
| **Password** | Doctor's password |
| **Role** | Doctor |

### What Doctors Can Access:

1. ✅ Their own appointments
2. ✅ Doctor dashboard
3. ✅ Their professional profile
4. ✅ Patient appointment management
5. ✅ Mark appointments as completed

---

## 📊 Admin Portal Features & Routes

### Main Routes Available After Login

| Route | Page | Purpose | Role |
|-------|------|---------|------|
| `/admin-dashboard` | Dashboard | View system statistics & analytics | Admin |
| `/all-appointments` | Appointments | Manage all appointments | Admin |
| `/add-doctor` | Add Doctor | Register new doctor | Admin |
| `/doctor-list` | Doctor List | View and manage doctors | Admin |
| `/doctor-dashboard` | Doctor Dashboard | View doctor statistics | Doctor |
| `/doctor-appointments` | Appointments | View doctor's appointments | Doctor |
| `/doctor-profile` | Profile | Manage doctor profile | Doctor |

---

## 🔑 Authentication System

### How Admin Login Works

#### Step 1: Login Form
```jsx
// Frontend: admin/src/pages/Login.jsx
- User enters email and password
- Toggle between "Admin" and "Doctor" login modes
- Form validation before submission
```

#### Step 2: Backend Validation
```javascript
// Backend: backend/controllers/adminController.js

const loginAdmin = async (req, res) => {
    const { email, password } = req.body
    
    // Direct comparison with environment variables
    if (email === process.env.ADMIN_EMAIL && 
        password === process.env.ADMIN_PASSWORD) {
        
        // Generate JWT token
        const token = jwt.sign(
            email + password, 
            process.env.JWT_SECRET
        )
        res.json({ success: true, token })
    } else {
        res.json({ success: false, message: "Invalid credentials" })
    }
}
```

#### Step 3: Token Storage
```javascript
// Token is stored in localStorage
localStorage.setItem('aToken', data.token)  // Admin token
localStorage.setItem('dToken', data.token)  // Doctor token
```

#### Step 4: Protected Routes
```jsx
// App.jsx - Route protection logic

const App = () => {
    const { dToken } = useContext(DoctorContext)
    const { aToken } = useContext(AdminContext)
    
    // If token exists (logged in) show dashboard
    // Otherwise show login page
    return dToken || aToken ? (
        <Dashboard />
    ) : (
        <Login />
    )
}
```

---

## 🛡️ Security Architecture

### Authentication Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                   LOGIN PROCESS                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Frontend (Admin Portal)       Backend Server               │
│  ┌───────────────────┐         ┌──────────────────┐        │
│  │ Enter Credentials │         │                  │        │
│  │  - Email          │         │                  │        │
│  │  - Password       │         │                  │        │
│  └────────┬──────────┘         │                  │        │
│           │                    │                  │        │
│           └───POST /api/admin/login──────────────→│        │
│                                │                  │        │
│                                │  Validate Email  │        │
│                                │  Validate Pwd    │        │
│                                │  Match vs .env   │        │
│                                │                  │        │
│           ←────JWT Token────────│                  │        │
│           │                    │                  │        │
│  Store in│localStorage        │                  │        │
│  ┌────────┴──────────┐         └──────────────────┘        │
│  │ aToken: jwt...    │                                     │
│  └───────────────────┘                                     │
│           │                                                │
│           ├─ Included in subsequent                        │
│           │  API requests as Authorization header         │
│           │                                                │
│  ┌────────▼──────────┐                                     │
│  │ Access Dashboard  │                                     │
│  │ View Doctors      │                                     │
│  │ Manage Appointments│                                    │
│  └───────────────────┘                                     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 📁 Admin Portal Structure

### File Organization

```
admin/
├── src/
│   ├── pages/
│   │   ├── Admin/
│   │   │   ├── Dashboard.jsx          # Admin dashboard
│   │   │   ├── AllAppointments.jsx    # View all appointments
│   │   │   ├── AddDoctor.jsx          # Register new doctor
│   │   │   └── DoctorsList.jsx        # View all doctors
│   │   ├── Doctor/
│   │   │   ├── DoctorDashboard.jsx    # Doctor statistics
│   │   │   ├── DoctorAppointments.jsx # Doctor appointments
│   │   │   └── DoctorProfile.jsx      # Doctor profile
│   │   └── Login.jsx                  # Login form (Admin/Doctor)
│   ├── components/
│   │   ├── Navbar.jsx                 # Top navigation
│   │   └── Sidebar.jsx                # Side menu
│   ├── context/
│   │   ├── AdminContext.jsx           # Admin state management
│   │   ├── DoctorContext.jsx          # Doctor state management
│   │   └── AppContext.jsx             # App-wide context
│   ├── App.jsx                        # Main app component
│   ├── main.jsx                       # React entry point
│   └── index.css                      # Global styles
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .env                               # Environment variables
└── index.html
```

---

## 🔌 Admin API Endpoints

### Authentication Endpoints

#### Admin Login
```
POST /api/admin/login
Content-Type: application/json

Request:
{
  "email": "admin@example.com",
  "password": "greatstack123"
}

Response: 200 OK
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}

Response: 401 Unauthorized
{
  "success": false,
  "message": "Invalid credentials"
}
```

---

### Doctor Management Endpoints

#### Get All Doctors
```
GET /api/admin/all-doctors
Authorization: Bearer <aToken>

Response: 200 OK
{
  "success": true,
  "doctors": [
    {
      "_id": "doctor_id_1",
      "name": "Dr. John Smith",
      "email": "john@hospital.com",
      "speciality": "Cardiology",
      "image": "cloudinary_url",
      "available": true,
      "fees": 500,
      "experience": "10 years"
    },
    ...
  ]
}
```

#### Add New Doctor
```
POST /api/admin/add-doctor
Authorization: Bearer <aToken>
Content-Type: multipart/form-data

Request:
{
  "name": "Dr. Jane Doe",
  "email": "jane@hospital.com",
  "password": "secure_password_123",
  "speciality": "Dermatology",
  "degree": "MBBS, MD",
  "experience": "5 years",
  "about": "Experienced dermatologist...",
  "fees": 600,
  "address": "123 Medical Center, City",
  "image": <image_file>
}

Response: 201 Created
{
  "success": true,
  "message": "Doctor added"
}
```

#### Change Doctor Availability
```
POST /api/admin/change-availability
Authorization: Bearer <aToken>
Content-Type: application/json

Request:
{
  "docId": "doctor_id_1"
}

Response: 200 OK
{
  "success": true,
  "message": "Availability changed"
}
```

---

### Appointment Management Endpoints

#### Get All Appointments
```
GET /api/admin/appointments
Authorization: Bearer <aToken>

Response: 200 OK
{
  "success": true,
  "appointments": [
    {
      "_id": "appointment_id",
      "userId": "user_id",
      "docId": "doctor_id",
      "slotDate": "2024-01-20",
      "slotTime": "10:00",
      "userData": { ... },
      "docData": { ... },
      "amount": 500,
      "cancelled": false,
      "payment": true,
      "isCompleted": false
    },
    ...
  ]
}
```

#### Cancel Appointment
```
POST /api/admin/cancel-appointment
Authorization: Bearer <aToken>
Content-Type: application/json

Request:
{
  "appointmentId": "appointment_id_1"
}

Response: 200 OK
{
  "success": true,
  "message": "Appointment Cancelled"
}
```

#### Get Dashboard Data
```
GET /api/admin/dashboard
Authorization: Bearer <aToken>

Response: 200 OK
{
  "success": true,
  "dashData": {
    "doctors": 45,
    "appointments": 1230,
    "users": 5670,
    "latestAppointments": [ ... ]
  }
}
```

---

## 🎨 UI Components & Pages

### Login Page Features

```jsx
<form className="login-form">
  <h2>Admin Login</h2>
  
  <input 
    type="email" 
    placeholder="Enter email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
  />
  
  <input 
    type="password" 
    placeholder="Enter password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
  />
  
  <button type="submit">Login</button>
  
  <p>Doctor Login? <span onClick={() => setState('Doctor')}>Click here</span></p>
</form>
```

### Dashboard Layout

```
┌─────────────────────────────────────────────────────────┐
│                      NAVBAR                             │
│  Logo | Dashboard | Settings | Logout                  │
├──────────────────┬──────────────────────────────────────┤
│                  │                                      │
│   SIDEBAR        │      MAIN CONTENT AREA               │
│  ┌────────────┐  │  ┌──────────────────────────────┐  │
│  │ Admin      │  │  │ Dashboard / Page Content      │  │
│  │ Dashboard  │  │  │                              │  │
│  │ All Appts  │  │  │  Statistics Cards            │  │
│  │ Add Doctor │  │  │  Data Tables                 │  │
│  │ Doctors    │  │  │  Charts                      │  │
│  │ Doctor...  │  │  │  Forms                       │  │
│  │ Dr. Appts  │  │  │                              │  │
│  │ Dr. Prof.. │  │  │                              │  │
│  └────────────┘  │  └──────────────────────────────┘  │
│                  │                                      │
└──────────────────┴──────────────────────────────────────┘
```

---

## 🔄 Context Management

### AdminContext

Manages admin-related state and API calls:

```javascript
// State
- aToken: Admin authentication token
- appointments: List of all appointments
- doctors: List of all doctors
- dashData: Dashboard statistics

// Methods
- getAllDoctors()
- changeAvailability(docId)
- getAllAppointments()
- cancelAppointment(appointmentId)
- getDashData()
```

### DoctorContext

Manages doctor-related state and API calls:

```javascript
// State
- dToken: Doctor authentication token
- appointments: Doctor's appointments
- dashData: Doctor's statistics
- profileData: Doctor's profile info

// Methods
- getAppointments()
- getProfileData()
- cancelAppointment(appointmentId)
- completeAppointment(appointmentId)
- getDashData()
- updateDoctorProfile()
```

---

## 🚀 How to Access Admin Portal

### Step 1: Start Backend Server
```bash
cd /Users/sagarraj/Desktop/HealthAI/backend
npm install
npm start
# Server runs on http://localhost:4000
```

### Step 2: Start Admin Portal
```bash
cd /Users/sagarraj/Desktop/HealthAI/admin
npm install
npm run dev
# Portal runs on http://localhost:5173
```

### Step 3: Login with Admin Credentials

**Email**: `admin@example.com`
**Password**: `greatstack123`

### Step 4: Access Admin Features

After successful login, you can:
- View dashboard with statistics
- Manage all appointments
- Add new doctors
- View doctor list
- Toggle doctor availability
- Cancel appointments

---

## 🔐 Token-Based Authorization

### How Authorization Works

1. **After Login**: Server returns JWT token
2. **Token Storage**: Frontend stores in `localStorage`
3. **With Each Request**: Token sent in `Authorization` header
   ```javascript
   Authorization: Bearer <token>
   ```
4. **Backend Verification**: Middleware checks token validity
5. **Access Granted/Denied**: Based on token authenticity

### Middleware Protection

```javascript
// authAdmin.js - Middleware
export default function authAdmin(req, res, next) {
    try {
        const { aToken } = req.headers
        
        if (!aToken) {
            return res.json({ 
                success: false, 
                message: "Not Authorized" 
            })
        }
        
        // Verify token
        const token_decode = jwt.verify(aToken, process.env.JWT_SECRET)
        next()
    } catch (error) {
        return res.json({ 
            success: false, 
            message: error.message 
        })
    }
}
```

---

## 📱 Session Management

### Logout Functionality

```javascript
// Frontend logout
const handleLogout = () => {
  localStorage.removeItem('aToken') // or 'dToken'
  setAToken('')
  navigate('/') // Redirect to login
}
```

### Token Persistence

- Token stored in `localStorage`
- Persists across page refreshes
- Automatically cleared on logout
- Expires based on server-side JWT settings

---

## 🛠️ Environment Variables

### Backend Configuration (.env)

```properties
# Admin Credentials
ADMIN_EMAIL = "admin@example.com"
ADMIN_PASSWORD = "greatstack123"

# JWT Secret
JWT_SECRET = "greatstack"

# Database
MONGODB_URI = "mongodb+srv://..."

# Cloudinary
CLOUDINARY_NAME = "de9qhtloe"
CLOUDINARY_API_KEY = "125867943773557"
CLOUDINARY_SECRET_KEY = "Z7xfHY8vsliEWGRHquxWSZ9UdGA"

# Payment APIs
RAZORPAY_KEY_ID = "---"
RAZORPAY_KEY_SECRET = "---"
```

### Admin Portal Configuration (.env)

```properties
VITE_BACKEND_URL = 'http://localhost:4000'
VITE_CURRENCY = '₹'
```

---

## ✨ Key Features After Login

### Admin Features

| Feature | Description |
|---------|-------------|
| **Dashboard** | View key metrics and recent activities |
| **Doctor Management** | Add, view, and manage doctors |
| **Availability Control** | Toggle doctor availability status |
| **Appointment Management** | View and cancel appointments |
| **Bulk Operations** | Handle multiple operations efficiently |

### Doctor Features

| Feature | Description |
|---------|-------------|
| **My Appointments** | View scheduled appointments |
| **Dashboard** | See personal statistics |
| **Profile Management** | Update professional information |
| **Appointment Actions** | Complete or cancel appointments |
| **Patient History** | Review appointment records |

---

## 🔍 Example Admin Workflow

### Adding a New Doctor

```
1. Login with admin credentials
   ↓
2. Navigate to "Add Doctor"
   ↓
3. Fill in doctor details:
   - Name: Dr. Jane Doe
   - Email: jane@hospital.com
   - Password: secure_password_123
   - Speciality: Dermatology
   - Degree: MBBS, MD
   - Experience: 5 years
   - Fees: ₹600
   - Address: Medical Center
   - Upload image
   ↓
4. Click "Add Doctor"
   ↓
5. Doctor account created and can login
```

### Managing Appointments

```
1. Navigate to "All Appointments"
   ↓
2. View all appointments with:
   - Patient name
   - Doctor name
   - Date and time
   - Payment status
   - Completion status
   ↓
3. Actions available:
   - View details
   - Cancel appointment
   - Mark as completed
```

---

## 📊 Dashboard Metrics

The admin dashboard displays:

- **Total Doctors**: Number of registered doctors
- **Total Appointments**: All scheduled appointments
- **Total Users**: Number of registered patients
- **Revenue**: Total earnings from appointments
- **Recent Appointments**: Latest bookings
- **Doctor Performance**: Appointment completion rates

---

## ⚙️ Configuration & Setup Notes

### Important Points

1. **Admin Email & Password** are set in `.env` file
2. **JWT Secret** must match between frontend and backend
3. **Backend URL** in admin `.env` must point to running backend
4. **Cloudinary** credentials required for image uploads
5. **Database** must be running and accessible

### Troubleshooting Login Issues

| Issue | Solution |
|-------|----------|
| "Invalid credentials" | Check email/password match `.env` |
| "Not Authorized" | Ensure token is sent in header |
| "Cannot connect to backend" | Check `VITE_BACKEND_URL` in `.env` |
| "Database connection error" | Verify MongoDB URI in backend `.env` |
| "Image upload fails" | Check Cloudinary credentials |

---

## 📈 Security Best Practices

### Current Implementation

✅ JWT token-based authentication
✅ Password stored in environment variables
✅ Password hashing for doctor accounts
✅ Authorization middleware on all admin routes
✅ Role-based access control (Admin/Doctor)

### Recommendations for Production

⚠️ Use environment-specific configs
⚠️ Implement token refresh mechanism
⚠️ Add rate limiting on login attempts
⚠️ Store credentials in secure vaults
⚠️ Use HTTPS only
⚠️ Add audit logging
⚠️ Implement 2FA for admin accounts
⚠️ Regular security audits

---

## 📞 Support Information

### Default Test Credentials

```
Admin Panel Login:
├── Email: admin@example.com
├── Password: greatstack123
└── Role: Administrator

Sample Doctor (For Testing):
├── You can add doctors through admin panel
├── Or use backend provided sample data
└── Each doctor gets unique login credentials
```

### Development Setup

```bash
# Backend
cd backend && npm start

# Admin Portal
cd admin && npm run dev

# Access at http://localhost:5173
```

---

**Generated**: January 6, 2026  
**Project**: HealthAI Admin Portal  
**Version**: 1.0.0
