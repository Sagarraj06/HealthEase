# HealthAI Admin Portal - Quick Reference Card

## 🎯 Quick Start

### Admin Login Credentials

```
URL: http://localhost:5173

📧 Email: admin@example.com
🔐 Password: greatstack123
```

---

## 📋 What You Can Do

### Dashboard Features

| Feature | Access Level | Purpose |
|---------|--------------|---------|
| View Statistics | Admin | See system overview |
| Manage Doctors | Admin | Add/Edit/Remove doctors |
| Manage Appointments | Admin | View/Cancel appointments |
| View Analytics | Admin | System performance data |
| Doctor Dashboard | Doctor | View personal stats |
| My Appointments | Doctor | View assigned appointments |

---

## 🔑 Authentication Details

### How It Works

```
┌─ Credentials (email + password)
│
├─ Sent to: POST /api/admin/login
│
├─ Backend checks against .env variables:
│  ├─ ADMIN_EMAIL = "admin@example.com"
│  └─ ADMIN_PASSWORD = "greatstack123"
│
├─ If valid → JWT token generated
│
├─ Token stored in localStorage
│
└─ Included in all future requests
```

### Token Structure

```javascript
{
  header: {
    alg: "HS256",
    typ: "JWT"
  },
  payload: {
    email + password combination,
    expiration time
  },
  signature: "Cryptographic signature"
}
```

---

## 🗂️ File Structure

### Key Files

```
admin/
├── src/
│   ├── pages/
│   │   ├── Login.jsx ................ Login form
│   │   ├── Admin/
│   │   │   ├── Dashboard.jsx ........ Main dashboard
│   │   │   ├── AllAppointments.jsx .. Appointment management
│   │   │   ├── AddDoctor.jsx ........ Add doctor form
│   │   │   └── DoctorsList.jsx ...... Doctor listing
│   │   └── Doctor/
│   │       ├── DoctorDashboard.jsx .. Doctor stats
│   │       ├── DoctorAppointments.jsx Appointments view
│   │       └── DoctorProfile.jsx .... Profile management
│   ├── context/
│   │   ├── AdminContext.jsx ......... Admin state & API calls
│   │   ├── DoctorContext.jsx ........ Doctor state & API calls
│   │   └── AppContext.jsx ........... App-wide context
│   ├── components/
│   │   ├── Navbar.jsx .............. Top navigation
│   │   └── Sidebar.jsx ............. Side menu
│   ├── App.jsx ..................... Main component
│   └── main.jsx .................... Entry point
├── .env ............................. Environment config
├── package.json .................... Dependencies
├── vite.config.js .................. Vite config
└── tailwind.config.js .............. Tailwind config
```

---

## 🌐 Environment Variables

### Admin (.env)

```properties
VITE_BACKEND_URL = 'http://localhost:4000'
VITE_CURRENCY = '₹'
```

### Backend (.env) - Admin Credentials

```properties
ADMIN_EMAIL = "admin@example.com"
ADMIN_PASSWORD = "greatstack123"
JWT_SECRET = "greatstack"
```

---

## 📡 Key API Endpoints

### Admin Endpoints

```
POST   /api/admin/login
GET    /api/admin/all-doctors
GET    /api/admin/appointments
POST   /api/admin/add-doctor
POST   /api/admin/cancel-appointment
POST   /api/admin/change-availability
GET    /api/admin/dashboard
```

### Doctor Endpoints

```
POST   /api/doctor/login
GET    /api/doctor/appointments
GET    /api/doctor/profile
POST   /api/doctor/cancel-appointment
POST   /api/doctor/complete-appointment
GET    /api/doctor/dashboard
```

---

## 🚀 Setup & Run

### Prerequisites

- Node.js installed
- Backend server running on `http://localhost:4000`
- MongoDB connected
- Cloudinary configured

### Start Admin Portal

```bash
# Navigate to admin directory
cd /Users/sagarraj/Desktop/HealthAI/admin

# Install dependencies
npm install

# Start development server
npm run dev

# Open browser to http://localhost:5173
```

### Start Backend (If Not Running)

```bash
cd /Users/sagarraj/Desktop/HealthAI/backend
npm install
npm start
```

---

## 🎨 UI Routes

### After Successful Login

| Route | Component | Features |
|-------|-----------|----------|
| `/admin-dashboard` | Dashboard | Stats, charts, overview |
| `/all-appointments` | Appointments | List, filter, cancel |
| `/add-doctor` | Form | Add new doctor |
| `/doctor-list` | List | View, edit, toggle status |
| `/doctor-dashboard` | Dashboard | Doctor's personal stats |
| `/doctor-appointments` | List | Doctor's appointments |
| `/doctor-profile` | Form | Doctor's profile edit |

---

## 💾 State Management

### AdminContext Properties

```javascript
aToken              // Admin auth token
appointments        // All appointments array
doctors            // All doctors array
dashData           // Dashboard statistics

Functions:
- getAllDoctors()
- changeAvailability(docId)
- getAllAppointments()
- cancelAppointment(appointmentId)
- getDashData()
```

### DoctorContext Properties

```javascript
dToken              // Doctor auth token
appointments        // Doctor's appointments
dashData           // Doctor's stats
profileData        // Doctor's profile

Functions:
- getAppointments()
- getProfileData()
- cancelAppointment(appointmentId)
- completeAppointment(appointmentId)
- getDashData()
```

---

## 🔐 Login Flow

```
User Interface
    ↓
[Enter Email & Password]
    ↓
[Click Login]
    ↓
POST /api/admin/login
    ↓
Backend Validation
    ↓
Email matches? + Password matches?
    ↓
YES → Generate JWT Token
    ↓
Return Token to Frontend
    ↓
Store in localStorage (aToken)
    ↓
Redirect to Dashboard
    ↓
Token included in Authorization header
    ↓
Access Protected Routes
```

---

## 📊 Admin Dashboard Components

### Dashboard View Shows

- **Statistics Cards**
  - Total Doctors
  - Total Appointments
  - Total Patients
  - Total Revenue

- **Recent Appointments**
  - Patient name
  - Doctor name
  - Date & time
  - Status

- **Doctor Performance**
  - Availability status
  - Appointments count
  - Patient ratings

---

## 🛠️ Common Admin Tasks

### Adding a Doctor

```
1. Click "Add Doctor" in sidebar
2. Fill form:
   - Name
   - Email
   - Password
   - Speciality
   - Degree
   - Experience
   - About
   - Fees
   - Address
   - Image upload
3. Click "Add Doctor"
4. Success message appears
5. Doctor can login with email/password
```

### Managing Appointments

```
1. Click "All Appointments"
2. View all appointments in table
3. Actions for each:
   - View details (click row)
   - Cancel appointment (cancel btn)
   - Mark as completed (if relevant)
4. Filter/Sort options available
5. Pagination for large datasets
```

### Toggling Doctor Availability

```
1. Go to "Doctor List"
2. Click on doctor card
3. Click "Available" toggle button
4. Status updates immediately
5. Reflected in booking system
```

---

## ⚠️ Important Notes

### Credentials Management

- **Email**: `admin@example.com`
- **Password**: `greatstack123`
- These are set in backend `.env` file
- DO NOT hardcode in frontend
- DO NOT commit `.env` to version control

### Session Management

- Token stored in `localStorage`
- Persists across page refreshes
- Auto-cleared on logout
- No session timeout shown currently

### Error Handling

- "Invalid credentials" → Check email/password
- "Not Authorized" → Token missing/invalid
- "Cannot connect" → Backend not running
- "Image upload failed" → Cloudinary issue

---

## 🔍 Debugging Tips

### Check Authentication Status

```javascript
// In browser console
localStorage.getItem('aToken')   // View admin token
localStorage.getItem('dToken')   // View doctor token
localStorage.clear()             // Clear all tokens (logout)
```

### Backend Connection

```bash
# Check if backend is running
curl http://localhost:4000

# Should return: "API Working"
```

### Inspect Network Requests

```javascript
// Check login request in DevTools
// Network tab → Filter: XHR
// POST /api/admin/login
// Response should contain token
```

---

## 📱 Responsive Design

### Breakpoints

- **Mobile**: < 640px (sidebar hidden by default)
- **Tablet**: 640px - 1024px (sidebar toggle)
- **Desktop**: > 1024px (sidebar always visible)

### Layout

- Navbar: Full width, sticky top
- Sidebar: Collapsible on mobile
- Main content: Responsive grid
- Tables: Horizontal scroll on small screens

---

## 🎯 User Flows

### Admin Workflow

```
Login → Dashboard → View Stats
  ↓
  ├─→ Doctors → Add/Edit/Remove
  ├─→ Appointments → View/Cancel
  ├─→ Doctor List → Toggle Availability
  └─→ Logout
```

### Doctor Workflow

```
Login → Dashboard → View Stats
  ↓
  ├─→ My Appointments → View/Complete
  ├─→ My Profile → Update Info
  └─→ Logout
```

---

## 📞 Quick Support

### Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Can't login | Verify credentials in `.env` |
| 404 Not Found | Check backend is running |
| Token expired | Logout and login again |
| Page blank | Check console for errors |
| Images not loading | Verify Cloudinary config |

### Debug Checklist

- [ ] Backend running on port 4000
- [ ] Admin .env has VITE_BACKEND_URL
- [ ] Backend .env has correct credentials
- [ ] MongoDB connected
- [ ] Cloudinary configured
- [ ] Correct email/password entered
- [ ] localStorage not corrupted

---

## 🚦 Status Indicators

### Appointment Status

- 🟢 **Active**: Scheduled, not cancelled
- 🔴 **Cancelled**: User/Admin cancelled
- ✅ **Completed**: Appointment finished
- ⏳ **Pending Payment**: Awaiting payment

### Doctor Status

- 🟢 **Available**: Accepting appointments
- 🔴 **Unavailable**: Not accepting
- ⭐ **Verified**: Admin verified
- ⚠️ **Pending**: Awaiting verification

---

## 💡 Tips & Tricks

### Efficient Navigation

- Use sidebar shortcuts
- Keyboard shortcuts (if implemented)
- Search filters on list pages
- Bulk operations for multiple items

### Data Management

- Export appointment reports
- Filter by date range
- Sort by columns
- Pagination for large lists

### Best Practices

- Regularly backup data
- Monitor system statistics
- Verify new doctors
- Cancel no-show appointments
- Update doctor availability regularly

---

## 📈 Performance Tips

- Clear browser cache if issues occur
- Use latest browser version
- Check network speed
- Monitor memory usage
- Optimize images size

---

## 🔄 Session Persistence

### Automatic Login

```javascript
// On app load, check for token in localStorage
useEffect(() => {
  const token = localStorage.getItem('aToken')
  if (token) {
    // Auto-login user
    setAToken(token)
  }
}, [])
```

### Logout Process

```javascript
const logout = () => {
  localStorage.removeItem('aToken')
  localStorage.removeItem('dToken')
  navigate('/login')
}
```

---

## 🎓 Learning Resources

### Code Files to Study

1. **Login Logic**: `pages/Login.jsx`
2. **Admin Context**: `context/AdminContext.jsx`
3. **Backend Controller**: `backend/controllers/adminController.js`
4. **Middleware Auth**: `backend/middleware/authAdmin.js`

### Key Concepts

- JWT authentication
- React Context API
- Axios HTTP requests
- Environment variables
- Role-based access control

---

**Quick Reference Card v1.0**  
**Created**: January 6, 2026  
**Project**: HealthAI Admin Portal
