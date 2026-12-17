# Blood Donation & Emergency Finder

A clean, modern, and intuitive full-stack web application designed to connect blood donors with patients and families requiring urgent blood donations.

---

## 🌟 Key Features

### 1. Donor Management & Dashboard
- **Role-Based Registration & Login**: Donors select their blood group (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`) and city location.
- **Live Availability Toggle**: One-click switch between **Available for Emergency Donations** and **Unavailable / Resting**.
- **Incoming Emergency Requests**: Filtered emergency blood requests compatible with the donor's blood group.
- **Accept / Reject with Privacy Consent**: Donors can accept requests and explicitly consent to reveal their contact phone number for hospital coordination.
- **Donation History Logger**: Log completed donations at partner hospitals with unit counts and dates.
- **Profile Management**: Update city, address, phone number, and medical notes.

### 2. Patient / Requester Coordination & Dashboard
- **Emergency Blood Request Creation**: Broadcast patient requirements including urgency priority (`CRITICAL`, `URGENT`, `NORMAL`), units required, hospital name & address, target date, and contact number.
- **Automated Donor Matching Alerts**: Instant in-app emergency notifications sent to matching compatible donors in the requested city.
- **Request Tracking**: Monitor live request status (`PENDING`, `MATCHED`, `FULFILLED`, `CANCELLED`).
- **Responded Donors Review**: View donors who accepted, read their messages, and access their consented phone number with 1-click calling.
- **Status Controls**: Mark requests as fulfilled or cancel them.

### 3. Compatibility Search Engine
- Search donors by blood group compatibility (e.g. `O-` universal red cell donor, `AB+` universal recipient).
- Filter by city/location, current availability, and exact blood group matching.
- **Medical Disclaimer**: Clear alerts reminding users that compatibility is for preliminary discovery and certified hospital cross-matching is mandatory.

### 4. Admin Management Console
- **System Overview**: Live stats on registered donors, total users, active requests, completed donations, and verified hospitals.
- **Donor Distribution**: Visual breakdown of registered donors across all 8 blood groups.
- **User Management**: Search, filter, verify donor accounts, and suspend/activate accounts.
- **Request Oversight**: Review all emergency requests across the network.
- **Hospital Directory**: Register new partner hospitals and toggle verification.
- **Security Audit Logs**: Chronological log of administrative actions with timestamp, admin email, and IP address.

### 5. In-App Notification Center
- Dropdown notification bell in the navigation bar with unread count badge.
- Instant alerts for new emergency requests, donor acceptances/rejections, and system notices.
- Individual "Mark as Read" and global "Mark All as Read".

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router DOM v7, Axios, Lucide React / React Icons
- **Backend**: Node.js, Express.js, JWT Authentication, bcryptjs password hashing, express-rate-limit
- **Database**: SQLite with Prisma ORM
- **Design Theme**: Healthcare Theme (Primary: `#D62828`, Background: `#F8FAFC`, Text: `#1E293B`, Secondary: `#FFFFFF`)

---

## 📁 Directory Structure

```text
blood-donation/
├── backend/
│   ├── config/
│   │   └── prisma.js             # Prisma client instance
│   ├── controllers/
│   │   ├── authController.js     # User registration, login, profile
│   │   ├── donorController.js    # Search, availability, requests, history
│   │   ├── requestController.js  # Emergency requests creation, tracking
│   │   ├── notificationController.js # In-app notification center
│   │   └── adminController.js    # Statistics, user control, audit logs
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT protection & role-based authorization
│   │   └── rateLimiter.js        # Brute-force rate limiting
│   ├── prisma/
│   │   ├── schema.prisma         # 8 Relational models + SQLite config
│   │   ├── seed.js               # Realistic seed data script
│   │   └── dev.db                # SQLite database file
│   ├── routes/                   # Modular Express route handlers
│   ├── services/
│   │   └── matchingService.js    # Compatibility matrix & discovery logic
│   ├── utils/                    # JWT generator, validators
│   ├── .env                      # Database URL & JWT Secret
│   ├── package.json
│   └── server.js                 # Express server entry point
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── common/
│   │   │       ├── Navbar.jsx    # Sticky navigation with notification bell
│   │   │       ├── Alert.jsx     # Reusable alert banners
│   │   │       └── ProtectedRoute.jsx # Role-based route guard
│   │   ├── context/
│   │   │   ├── AuthContext.jsx   # Global user state & JWT handling
│   │   │   └── NotificationContext.jsx # Polling notification center
│   │   ├── pages/
│   │   │   ├── Home.jsx          # Landing page with stats, matrix & CTA
│   │   │   ├── Login.jsx         # Sign in with 1-click demo accounts
│   │   │   ├── Register.jsx      # Role selector (Donor vs Requester)
│   │   │   ├── FindDonors.jsx    # Real-time search & compatibility filters
│   │   │   ├── EmergencyRequest.jsx # Broadcast emergency requests
│   │   │   ├── donor/DonorDashboard.jsx # Availability switch, incoming requests
│   │   │   ├── requester/RequesterDashboard.jsx # Active requests & revealed phones
│   │   │   └── admin/AdminDashboard.jsx # User management & audit logs
│   │   ├── services/
│   │   │   └── api.js            # Axios client with interceptors
│   │   ├── App.jsx               # Route configuration & layout
│   │   ├── index.css             # Tailwind CSS & branding colors
│   │   └── main.jsx
│   ├── tailwind.config.js        # Theme colors (#D62828 primary)
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## 🚀 Running the Project

### 1. Backend Server
```bash
cd backend
npm run dev
# Running at http://localhost:5000
```

### 2. Frontend Development Server
```bash
cd frontend
npm run dev
# Running at http://localhost:5173
```

---

## 🔑 Pre-Seeded Test Accounts

You can log in at **[http://localhost:5173/login](http://localhost:5173/login)** using either the **1-Click Demo Buttons** on the page or entering:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@bloodfinder.org` | `Admin@123` | System admin with full oversight & audit logs |
| **Donor (O-)** | `rahul.donor@gmail.com` | `Donor@123` | Universal red cell donor in Mumbai (6 donations) |
| **Donor (O+)** | `priya.donor@gmail.com` | `Donor@123` | Donor in Mumbai (4 donations) |
| **Donor (A+)** | `amit.donor@gmail.com` | `Donor@123` | Donor in New Delhi (3 donations) |
| **Donor (B+)** | `sneha.donor@gmail.com` | `Donor@123` | Donor in Pune (5 donations) |
| **Requester** | `deepak.requester@gmail.com` | `Requester@123` | Patient family with active emergency requests |
| **Requester** | `kavita.requester@gmail.com` | `Requester@123` | Patient family member |
