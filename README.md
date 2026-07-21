# Leave Management System

A complete, responsive Leave Management System built with **plain HTML/CSS/JavaScript** on the frontend and **Node.js + Express + MongoDB (Mongoose)** on the backend. No frontend frameworks or CSS libraries used.

---

## 1. Folder Structure

```
LeaveManagement/
├── client/                 # Frontend (open with Live Server, or serve statically)
│   ├── index.html
│   ├── login.html
│   ├── dashboard.html
│   ├── applyLeave.html
│   ├── history.html
│   ├── balance.html
│   ├── profile.html
│   ├── admin.html
│   ├── css/
│   │   ├── style.css
│   │   └── responsive.css
│   └── js/
│       ├── common.js        # shared helpers (API, toast, sidebar, auth guard, dark mode)
│       ├── login.js
│       ├── dashboard.js
│       ├── apply.js
│       ├── history.js
│       ├── balance.js
│       ├── profile.js
│       └── admin.js
│
├── server/                 # Backend
│   ├── server.js
│   ├── seed.js              # creates demo admin + employees
│   ├── package.json
│   ├── .env.example
│   ├── config/db.js
│   ├── models/
│   │   ├── Employee.js
│   │   └── Leave.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── leaveController.js
│   │   └── employeeController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── leaveRoutes.js
│   │   └── employeeRoutes.js
│   └── middleware/
│       └── auth.js          # JWT protect + adminOnly
│
└── README.md
```

---

## 2. Installation & Setup

### Prerequisites
- Node.js (v18+) installed
- MongoDB running locally (`mongod`) — or a MongoDB Atlas connection string

### Steps

```bash
# 1. Go into the server folder
cd LeaveManagement/server

# 2. Install dependencies
npm install

# 3. Create your .env file
cp .env.example .env
# (edit .env if your MongoDB URI or port is different)

# 4. Seed demo data (creates 1 admin + 2 employees)
npm run seed

# 5. Start the server
npm run dev
# Server runs at http://localhost:5000
```

### Frontend
Open `client/login.html` directly in your browser, or better, serve the `client` folder with a static server / VS Code "Live Server" extension so relative paths and CORS work smoothly (e.g. `http://127.0.0.1:5500/login.html`).

> The frontend calls the API at `http://localhost:5000/api` — this is set in `client/js/common.js` as `API_BASE`. Change it there if your backend runs elsewhere.

---

## 3. Demo Logins (after running `npm run seed`)

| Role     | Employee ID | Password  |
|----------|-------------|-----------|
| Admin    | ADMIN001    | admin123  |
| Employee | EMP001      | emp123    |
| Employee | EMP002      | emp123    |

---

## 4. REST API Reference

| Method | Endpoint                     | Auth        | Description                          |
|--------|-------------------------------|-------------|---------------------------------------|
| POST   | `/api/login`                  | Public      | Login with employeeId + password      |
| POST   | `/api/applyLeave`              | Employee    | Submit a new leave application        |
| GET    | `/api/leaveHistory/:employeeId`| Employee    | Get all leaves for one employee       |
| GET    | `/api/leaveBalance/:employeeId`| Employee    | Get casual/medical leave balance      |
| GET    | `/api/leaves`                  | Admin       | Get all leave requests (search/filter)|
| PUT    | `/api/approveLeave/:id`        | Admin       | Approve a pending leave               |
| PUT    | `/api/rejectLeave/:id`         | Admin       | Reject a pending leave                |
| DELETE | `/api/leave/:id`               | Admin       | Delete a leave record                 |
| GET    | `/api/employees`               | Admin       | List all employees (search)           |
| PUT    | `/api/profile/:employeeId`     | Employee    | Update email/phone/photo              |

All protected routes require an `Authorization: Bearer <token>` header — the token is returned from `/api/login` and stored automatically in `localStorage` by the frontend.

---

## 5. Features Implemented

- ✅ Login with validation (employee + admin)
- ✅ Dashboard with 6 stat cards, welcome message, doughnut chart (Chart.js)
- ✅ Apply Leave with auto-calculated days + full validation
- ✅ Leave History with search, sortable columns, pagination, print, colored status badges
- ✅ Leave Balance with animated progress bars
- ✅ Admin Panel: approve/reject/delete leaves, view employees, search + filter by type/status
- ✅ Profile page with editable email/phone
- ✅ Sidebar navigation + hamburger menu for mobile
- ✅ Dark mode toggle (persisted in localStorage)
- ✅ Toast notifications, confirmation modals, loading spinner
- ✅ Fully responsive (desktop / tablet / mobile)
- ✅ Soft color palette, rounded cards, light glassmorphism styling

---

## 6. Testing the App

1. Run `npm run seed` then `npm run dev` in `server/`.
2. Open `login.html`, log in as `EMP001` / `emp123`.
3. Go to **Apply Leave**, submit a request — check it appears in **Leave History** as "Pending".
4. Log out, log back in as `ADMIN001` / `admin123`.
5. In the **Admin Panel**, approve or reject the request — balances update automatically.
6. Log back in as the employee and check **Leave Balance** — the progress bar reflects the change.

---

## 7. Notes for Beginners

- Every file is commented to explain what it does and why.
- The backend follows a clean **MVC-style** structure: `models/` → `controllers/` → `routes/`.
- Passwords are hashed with `bcryptjs` before being stored — never store plain text passwords.
- Auth uses a simple JSON Web Token (JWT) stored in `localStorage` on the frontend.
- Feel free to extend this project — e.g. add email notifications, PDF export with a library like `jspdf`, or multi-level approval workflows.
