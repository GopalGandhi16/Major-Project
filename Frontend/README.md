# AlignPrep AI - Placement & Career Intelligence Platform

A production-quality campus placement intelligence platform designed to help engineering students prepare for high-tier recruitment drives (Juspay, DE Shaw, TCS Digital, Schneider Electric, Capgemini, Infosys) using company-specific insights, deterministic skill-gap analysis, customized 15-day preparation sprints, and AI mock interview simulations.

---

## Architecture Overview

- **Frontend**: React 18, Vite 5, Tailwind CSS, React Router v6, Lucide React, Axios.
- **Backend (Phase 2, Sprint 1)**: Node.js, Express, Mongoose, MongoDB, JWT authentication, bcryptjs password hashing.
- **Database**: MongoDB (local or Atlas URI).

---

## Directory Structure

```
Major-Project/
├── backend/                  # Node.js + Express + Mongoose Backend
│   ├── src/
│   │   ├── config/           # MongoDB connection configuration (db.js)
│   │   ├── controllers/      # Auth & user business logic (authController.js)
│   │   ├── middleware/       # JWT auth & centralized error handler
│   │   ├── models/           # Mongoose User model (User.js)
│   │   ├── routes/           # Health (/api/health) & Auth (/api/auth) routes
│   │   ├── app.js            # Express app configuration & CORS
│   │   └── server.js         # Entry point & DB bootstrap
│   ├── .env.example          # Backend environment template
│   ├── .env                  # Backend environment secrets (git-ignored)
│   └── package.json          # Backend dependencies & scripts
├── src/                      # React Frontend (Preserved Phase 1)
│   ├── components/           # UI primitives, AppLayout, Navbar, Sidebar, Dashboard widgets
│   ├── pages/                # All public & protected pages
│   ├── routes/               # AppRoutes.jsx
│   ├── services/             # api.js (Axios client connected to backend)
│   ├── context/              # AuthContext.jsx (JWT-backed session state)
│   └── data/                 # mockData.js (non-auth Phase 1 feature data)
├── .env.example              # Frontend environment template
├── .env                      # Frontend environment variables
├── package.json              # Frontend dependencies & root convenience scripts
└── vite.config.js
```

---

## Prerequisites

1. **Node.js**: v18.0.0 or higher (v22+ recommended).
2. **MongoDB**: Local MongoDB Server v6.0+ running on port 27017, or a MongoDB Atlas connection string.

---

## Environment Configuration

### 1. Backend (`backend/.env`)
Copy the template file:
```bash
cp backend/.env.example backend/.env
```
Default configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/alignprep_db
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:3000
```

### 2. Frontend (`.env`)
Copy the template file:
```bash
cp .env.example .env
```
Default configuration:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Installation & Setup

### 1. Install Frontend Dependencies
```bash
# In the project root directory:
npm install
```

### 2. Install Backend Dependencies
```bash
# In the backend directory:
cd backend
npm install
cd ..
```

### 3. Ensure MongoDB is Running
On Windows (Powershell as Administrator):
```powershell
Start-Service MongoDB
```
Or verify service status:
```powershell
Get-Service -Name MongoDB
```
Or start via mongod command:
```bash
mongod --dbpath <path-to-data-directory>
```

---

## Running the Application

### Option A: Run Backend & Frontend in Separate Terminals (Recommended)

**Terminal 1: Start Backend (Port 5000)**
```bash
cd backend
npm run dev
# Or from root: npm run server:dev
```
Expected output:
```
✅ MongoDB Connected: 127.0.0.1 (alignprep_db)
🚀 AlignPrep Backend Server running on port 5000 [development]
📡 Health Check: http://localhost:5000/api/health
```

**Terminal 2: Start Frontend (Port 3000)**
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Endpoints Reference

### Health Check
- **`GET /api/health`**
  - Public
  - Returns backend health, uptime, and MongoDB connectivity state.

### Authentication
- **`POST /api/auth/register`**
  - Public
  - Body: `{ "name": "Aarav Sharma", "email": "aarav@example.edu", "password": "password123" }`
  - Returns: `{ "success": true, "token": "<jwt>", "user": { "id", "name", "email", ... } }` (Never returns password)
- **`POST /api/auth/login`**
  - Public
  - Body: `{ "email": "aarav@example.edu", "password": "password123" }`
  - Returns: `{ "success": true, "token": "<jwt>", "user": { ... } }`
- **`GET /api/auth/me`**
  - Protected (Requires Header: `Authorization: Bearer <token>`)
  - Returns current authenticated user profile.

---

## Verification & Testing

To run the automated API test suite against the live backend:
```bash
node scratch/test-backend-auth.js
```

To build the frontend for production:
```bash
npm run build
```
