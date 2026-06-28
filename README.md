# InAmigos Volunteer Portal — Setup Guide

## Project Structure
```
volunteer/
├── server/          ← Node.js + Express + MongoDB backend
│   ├── .env         ← 🔑 Configure your MongoDB URI here
│   ├── server.js
│   ├── models/      ← Mongoose schemas
│   └── routes/      ← API routes
├── client/          ← React (Vite) frontend
│   ├── .env         ← VITE_API_URL (defaults to localhost:5000)
│   └── src/
│       ├── pages/VolunteerForm/    ← 4-step registration form
│       ├── pages/AdminDashboard/   ← Admin view
│       ├── pages/AdminLogin.jsx
│       └── components/
└── schema.sql       ← SQL reference schema
```

---

## ⚙️ Setup Instructions

### 1. Configure MongoDB Atlas
Edit `server/.env` and replace the placeholders:
```
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_PASS@cluster0.xxxxx.mongodb.net/inamigos_volunteers
JWT_SECRET=your_long_random_secret_here
```

### 2. Start the Backend
```bash
cd volunteer/server
npm install       # already done
npm run dev       # starts on http://localhost:5000
```

On first run, a default admin account is auto-created:
- **Email:** `admin@inamigosfoundation.org`
- **Password:** `Admin@IAF2024`
> Change these in `.env` before going live!

### 3. Start the Frontend
```bash
cd volunteer/client
npm run dev       # starts on http://localhost:5173
```

---

## 🌐 Routes

| URL | Description |
|-----|-------------|
| `http://localhost:5173/` | Volunteer registration form |
| `http://localhost:5173/admin/login` | Admin login |
| `http://localhost:5173/admin` | Admin dashboard (requires login) |

---

## 🔌 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/volunteers` | Public | Submit registration |
| `GET` | `/api/volunteers/check-email` | Public | Duplicate check |
| `POST` | `/api/admin/login` | Public | Admin login |
| `GET` | `/api/admin/volunteers` | JWT | List volunteers |
| `GET` | `/api/admin/volunteers/:id` | JWT | Single volunteer |
| `PATCH` | `/api/admin/volunteers/:id/status` | JWT | Update status |
| `GET` | `/api/admin/stats` | JWT | Dashboard stats |
