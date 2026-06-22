# HealthAI Admin Portal - Code Deep Dive

## 🔐 Authentication Implementation

### 1. Frontend Login Component (`admin/src/pages/Login.jsx`)

```jsx
import axios from 'axios'
import React, { useContext, useState } from 'react'
import { DoctorContext } from '../context/DoctorContext'
import { AdminContext } from '../context/AdminContext'
import { toast } from 'react-toastify'

const Login = () => {

  // State management
  const [state, setState] = useState('Admin')  // Toggle between Admin/Doctor
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Backend URL from environment
  const backendUrl = import.meta.env.VITE_BACKEND_URL

  // Context setters
  const { setDToken } = useContext(DoctorContext)
  const { setAToken } = useContext(AdminContext)

  // Form submission handler
  const onSubmitHandler = async (event) => {
    event.preventDefault()

    try {
      if (state === 'Admin') {
        // Admin login
        const { data } = await axios.post(
          backendUrl + '/api/admin/login', 
          { email, password }
        )

        if (data.success) {
          // Store token in context and localStorage
          setAToken(data.token)
          localStorage.setItem('aToken', data.token)
          
          // Redirect happens automatically (token triggers route change)
        } else {
          toast.error(data.message)
        }

      } else {
        // Doctor login
        const { data } = await axios.post(
          backendUrl + '/api/doctor/login', 
          { email, password }
        )

        if (data.success) {
          setDToken(data.token)
          localStorage.setItem('dToken', data.token)
        } else {
          toast.error(data.message)
        }
      }

    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <form onSubmit={onSubmitHandler} className='min-h-[80vh] flex items-center'>
      <div className='flex flex-col gap-3 m-auto items-start p-8 min-w-[340px] sm:min-w-96 border rounded-xl text-[#5E5E5E] text-sm shadow-lg'>
        
        {/* Title */}
        <p className='text-2xl font-semibold m-auto'>
          <span className='text-primary'>{state}</span> Login
        </p>

        {/* Email Input */}
        <div className='w-full'>
          <p>Email</p>
          <input 
            onChange={(e) => setEmail(e.target.value)} 
            value={email} 
            className='border border-[#DADADA] rounded w-full p-2 mt-1' 
            type="email" 
            required 
          />
        </div>

        {/* Password Input */}
        <div className='w-full'>
          <p>Password</p>
          <input 
            onChange={(e) => setPassword(e.target.value)} 
            value={password} 
            className='border border-[#DADADA] rounded w-full p-2 mt-1' 
            type="password" 
            required 
          />
        </div>

        {/* Submit Button */}
        <button className='bg-primary text-white w-full py-2 rounded-md text-base'>
          Login
        </button>

        {/* Toggle between Admin/Doctor */}
        {state === 'Admin' ? (
          <p>Doctor Login? <span onClick={() => setState('Doctor')} 
             className='text-primary underline cursor-pointer'>Click here</span></p>
        ) : (
          <p>Admin Login? <span onClick={() => setState('Admin')} 
             className='text-primary underline cursor-pointer'>Click here</span></p>
        )}

      </div>
    </form>
  )
}

export default Login
```

---

### 2. Backend Login Controller (`backend/controllers/adminController.js`)

```javascript
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import validator from "validator"
import appointmentModel from "../models/appointmentModel.js"
import doctorModel from "../models/doctorModel.js"
import userModel from "../models/userModel.js"

// ============================================
// ADMIN LOGIN - Validates credentials from .env
// ============================================
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body

    // Direct comparison with environment variables
    if (email === process.env.ADMIN_EMAIL && 
        password === process.env.ADMIN_PASSWORD) {
      
      // Create JWT token
      // Token = JWT(email + password, secret)
      const token = jwt.sign(
        email + password,  // Payload
        process.env.JWT_SECRET  // Secret
      )

      // Return success with token
      res.json({ success: true, token })

    } else {
      // Credentials don't match
      res.json({ 
        success: false, 
        message: "Invalid credentials" 
      })
    }

  } catch (error) {
    console.log(error)
    res.json({ success: false, message: error.message })
  }
}

// ============================================
// GET ALL DOCTORS
// ============================================
const allDoctors = async (req, res) => {
  try {
    const doctors = await doctorModel.find({})
    res.json({ success: true, doctors })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// ============================================
// ADD NEW DOCTOR
// ============================================
const addDoctor = async (req, res) => {
  try {
    const { name, email, password, speciality, degree, experience, 
            about, fees, address } = req.body
    const imageFile = req.file

    // Validate all required fields
    if (!name || !email || !password || !speciality || !degree || 
        !experience || !about || !fees || !address) {
      return res.json({ success: false, message: "Missing Details" })
    }

    // Validate email format
    if (!validator.isEmail(email)) {
      return res.json({ success: false, message: "Invalid email" })
    }

    // Validate password strength
    if (password.length < 8) {
      return res.json({ success: false, message: "Password too weak" })
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    // Upload image to Cloudinary
    const { v2: cloudinary } = require('cloudinary')
    const imageUpload = await cloudinary.uploader.upload(
      imageFile.path, 
      { resource_type: "image" }
    )
    const imageUrl = imageUpload.secure_url

    // Create doctor object
    const doctorData = {
      name,
      email,
      image: imageUrl,
      password: hashedPassword,
      speciality,
      degree,
      experience,
      about,
      fees,
      address: JSON.parse(address),
      date: Date.now()
    }

    // Save to database
    const newDoctor = new doctorModel(doctorData)
    await newDoctor.save()

    res.json({ success: true, message: "Doctor added successfully" })

  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// ============================================
// GET ALL APPOINTMENTS
// ============================================
const appointmentsAdmin = async (req, res) => {
  try {
    const appointments = await appointmentModel.find({})
    res.json({ success: true, appointments })
  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// ============================================
// CANCEL APPOINTMENT
// ============================================
const appointmentCancel = async (req, res) => {
  try {
    const { appointmentId } = req.body

    // Update appointment to mark as cancelled
    await appointmentModel.findByIdAndUpdate(
      appointmentId, 
      { cancelled: true }
    )

    res.json({ success: true, message: 'Appointment Cancelled' })

  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

// ============================================
// ADMIN DASHBOARD
// ============================================
const adminDashboard = async (req, res) => {
  try {
    // Get counts from database
    const doctors = await doctorModel.countDocuments({})
    const users = await userModel.countDocuments({})
    const appointments = await appointmentModel.countDocuments({})

    // Get latest appointments
    const dashData = {
      doctors,
      appointments,
      users,
      latestAppointments: await appointmentModel
        .find({})
        .limit(10)
        .sort({ _id: -1 })
    }

    res.json({ success: true, dashData })

  } catch (error) {
    res.json({ success: false, message: error.message })
  }
}

export { loginAdmin, allDoctors, addDoctor, appointmentsAdmin, 
         appointmentCancel, adminDashboard }
```

---

### 3. Admin Context (`admin/src/context/AdminContext.jsx`)

```javascript
import axios from "axios"
import { createContext, useState } from "react"
import { toast } from "react-toastify"

// Create context
export const AdminContext = createContext()

const AdminContextProvider = (props) => {

  const backendUrl = import.meta.env.VITE_BACKEND_URL

  // State
  const [aToken, setAToken] = useState(
    localStorage.getItem('aToken') ? localStorage.getItem('aToken') : ''
  )
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [dashData, setDashData] = useState(false)

  // =======================================
  // Get all doctors from database
  // =======================================
  const getAllDoctors = async () => {
    try {
      const { data } = await axios.get(
        backendUrl + '/api/admin/all-doctors',
        { headers: { aToken } }  // Include token in header
      )

      if (data.success) {
        setDoctors(data.doctors)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  // =======================================
  // Change doctor availability
  // =======================================
  const changeAvailability = async (docId) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/admin/change-availability',
        { docId },
        { headers: { aToken } }
      )

      if (data.success) {
        toast.success(data.message)
        getAllDoctors()  // Refresh doctor list
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  // =======================================
  // Get all appointments
  // =======================================
  const getAllAppointments = async () => {
    try {
      const { data } = await axios.get(
        backendUrl + '/api/admin/appointments',
        { headers: { aToken } }
      )

      if (data.success) {
        setAppointments(data.appointments.reverse())  // Newest first
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  // =======================================
  // Cancel appointment
  // =======================================
  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        backendUrl + '/api/admin/cancel-appointment',
        { appointmentId },
        { headers: { aToken } }
      )

      if (data.success) {
        toast.success(data.message)
        getAllAppointments()  // Refresh list
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  // =======================================
  // Get dashboard data
  // =======================================
  const getDashData = async () => {
    try {
      const { data } = await axios.get(
        backendUrl + '/api/admin/dashboard',
        { headers: { aToken } }
      )

      if (data.success) {
        setDashData(data.dashData)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  // Provide values and functions to child components
  const value = {
    aToken,
    setAToken,
    appointments,
    getAllAppointments,
    cancelAppointment,
    doctors,
    getAllDoctors,
    changeAvailability,
    dashData,
    getDashData
  }

  return (
    <AdminContext.Provider value={value}>
      {props.children}
    </AdminContext.Provider>
  )
}

export default AdminContextProvider
```

---

### 4. Authentication Middleware (`backend/middleware/authAdmin.js`)

```javascript
import jwt from 'jsonwebtoken'

// Middleware to verify admin token
const authAdmin = async (req, res, next) => {
  try {
    // Get token from request header
    const { aToken } = req.headers

    // Check if token exists
    if (!aToken) {
      return res.json({ 
        success: false, 
        message: "Not Authorized Login Again" 
      })
    }

    try {
      // Verify token signature
      const token_decode = jwt.verify(
        aToken, 
        process.env.JWT_SECRET
      )
      
      // If valid, continue to next middleware
      next()

    } catch (error) {
      // Invalid token
      return res.json({ 
        success: false, 
        message: "Token Expired Login Again" 
      })
    }

  } catch (error) {
    res.json({ 
      success: false, 
      message: error.message 
    })
  }
}

export default authAdmin
```

---

### 5. App Component - Route Protection (`admin/src/App.jsx`)

```jsx
import React, { useContext } from 'react'
import { DoctorContext } from './context/DoctorContext'
import { AdminContext } from './context/AdminContext'
import { Route, Routes } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

// Components
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'

// Pages
import Dashboard from './pages/Admin/Dashboard'
import AllAppointments from './pages/Admin/AllAppointments'
import AddDoctor from './pages/Admin/AddDoctor'
import DoctorsList from './pages/Admin/DoctorsList'
import Login from './pages/Login'
import DoctorAppointments from './pages/Doctor/DoctorAppointments'
import DoctorDashboard from './pages/Doctor/DoctorDashboard'
import DoctorProfile from './pages/Doctor/DoctorProfile'

const App = () => {

  // Get tokens from context
  const { dToken } = useContext(DoctorContext)
  const { aToken } = useContext(AdminContext)

  // ========================================
  // Route Protection Logic
  // If token exists (logged in), show dashboard
  // Otherwise show login page
  // ========================================
  return dToken || aToken ? (
    <div className='bg-[#F8F9FD]'>
      <ToastContainer />
      
      {/* Main Layout */}
      <Navbar />
      
      <div className='flex items-start'>
        <Sidebar />
        
        {/* Routes */}
        <Routes>
          <Route path='/' element={<></>} />
          <Route path='/admin-dashboard' element={<Dashboard />} />
          <Route path='/all-appointments' element={<AllAppointments />} />
          <Route path='/add-doctor' element={<AddDoctor />} />
          <Route path='/doctor-list' element={<DoctorsList />} />
          <Route path='/doctor-dashboard' element={<DoctorDashboard />} />
          <Route path='/doctor-appointments' element={<DoctorAppointments />} />
          <Route path='/doctor-profile' element={<DoctorProfile />} />
        </Routes>
      </div>
    </div>
  ) : (
    <>
      <ToastContainer />
      {/* Show login if no token */}
      <Login />
    </>
  )
}

export default App
```

---

## 🔄 Authentication Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                   COMPLETE AUTH FLOW                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  CLIENT SIDE (Admin Portal)                                     │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Login.jsx                                             │    │
│  │  • User enters email & password                        │    │
│  │  • Selects Admin or Doctor mode                        │    │
│  │  • Clicks Login button                                 │    │
│  │                                                         │    │
│  │  onSubmitHandler()                                     │    │
│  │  ↓                                                      │    │
│  │  axios.post('/api/admin/login', { email, password })  │    │
│  └────────────────────────────────────────────────────────┘    │
│         ↓ (HTTP POST request)                                   │
│                                                                  │
│  SERVER SIDE (Backend)                                          │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Route: POST /api/admin/login                          │    │
│  │         ↓                                               │    │
│  │  adminController.loginAdmin()                          │    │
│  │  • Extract email & password from req.body              │    │
│  │  • Compare with process.env.ADMIN_EMAIL                │    │
│  │  • Compare with process.env.ADMIN_PASSWORD             │    │
│  │                                                         │    │
│  │  if (email match && password match)                     │    │
│  │  ├─ token = jwt.sign(email + password, JWT_SECRET)    │    │
│  │  ├─ return { success: true, token }                   │    │
│  │  else                                                   │    │
│  │  └─ return { success: false, message: "..." }         │    │
│  └────────────────────────────────────────────────────────┘    │
│         ↓ (HTTP 200 with JSON)                                  │
│                                                                  │
│  CLIENT SIDE (Processing Response)                              │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  if (data.success)                                     │    │
│  │  ├─ setAToken(data.token)                              │    │
│  │  ├─ localStorage.setItem('aToken', data.token)        │    │
│  │  ├─ Component re-renders with aToken = true           │    │
│  │  ├─ App.jsx checks: dToken || aToken → true           │    │
│  │  └─ Shows Dashboard (protected route)                 │    │
│  │                                                         │    │
│  │  else                                                   │    │
│  │  └─ toast.error(data.message)                          │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  SUBSEQUENT REQUESTS (Authenticated)                            │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  GET /api/admin/appointments                           │    │
│  │  Headers: { aToken: "jwt_token_here" }                │    │
│  │         ↓                                               │    │
│  │  authAdmin middleware                                  │    │
│  │  • Extract aToken from headers                         │    │
│  │  • Verify signature with jwt.verify()                  │    │
│  │  • If valid: next() → proceed to controller            │    │
│  │  • If invalid: return { success: false }              │    │
│  │         ↓                                               │    │
│  │  appointmentsAdmin()                                   │    │
│  │  • Fetch from database                                 │    │
│  │  • Return data                                         │    │
│  │         ↓                                               │    │
│  │  AdminContext.getAllAppointments()                     │    │
│  │  • Update state with appointments                      │    │
│  │  • Component re-renders with new data                 │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
│  LOGOUT                                                          │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  localStorage.removeItem('aToken')                     │    │
│  │  setAToken('')                                         │    │
│  │  App.jsx re-renders: dToken || aToken → false         │    │
│  │  Redirects to Login page                               │    │
│  └────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📝 Key Code Snippets

### Storing Token

```javascript
// After successful login
localStorage.setItem('aToken', data.token)
```

### Retrieving Token

```javascript
// On app load
const token = localStorage.getItem('aToken')
if (token) {
  setAToken(token)  // Auto-login
}
```

### Sending with Requests

```javascript
// In API calls
axios.get(backendUrl + '/api/admin/all-doctors', {
  headers: { aToken }  // Include token
})
```

### Clearing on Logout

```javascript
// Logout function
localStorage.removeItem('aToken')
localStorage.removeItem('dToken')
setAToken('')
setDToken('')
```

---

## 🔍 Environment Variables Used

```javascript
// Frontend (.env)
import.meta.env.VITE_BACKEND_URL  // URL of backend server

// Backend (.env)
process.env.ADMIN_EMAIL           // Admin email
process.env.ADMIN_PASSWORD        // Admin password
process.env.JWT_SECRET            // Secret for signing tokens
```

---

**Code Documentation v1.0**  
**Generated**: January 6, 2026  
**Project**: HealthAI Admin Portal
