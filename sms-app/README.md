# Store Management System (SMS)
## DAB Enterprise LTD — Kigali City, Rwanda

**National Practical Exam 2025-2026**
**Candidate:** NIYONSENGA Egide

---

## Project Description

DAB Enterprise LTD is a company specialized in selling building tools and construction
materials. This web-based Store Management System (SMS) was developed to replace the
manual record-keeping system and manage all stock operations efficiently.

The system allows users to:
- Record items received into stock (Stock In)
- Record items issued out of stock (Stock Out)
- Search and manage all records with full CRUD operations
- Generate daily stock status reports per item

---

## ERD Summary

```
Users (UserID PK, User_Name, Password)
   |
   |---- StockIn (StockInID PK, ItemName, Description, QuantityIn,
   |              TotalQuantityIn, SupplierName, StockInDate, UserID FK)
   |         |
   |         |---- StockOut (StockOutID PK, QuantityOut, TotalQuantityOut,
   |                         StockOutDate, StockInID FK, UserID FK)
```

**Relationships:**
- Each StockIn record is linked to the User who recorded it (FK: UserID)
- Each StockOut record is linked to a StockIn item (FK: StockInID) and the User who recorded it (FK: UserID)
- When an item is received, its quantity in stock increases (StockIn)
- When an item is issued, its quantity in stock reduces (StockOut)

---

## Managed Items

| # | Item Name       |
|---|-----------------|
| 1 | Steel bars      |
| 2 | Wheelbarrows    |
| 3 | Ceramic tiles   |
| 4 | Cement          |
| 5 | Painting brush  |
| 6 | Color Paint     |
| 7 | Masonry nails   |
| 8 | Iron sheets     |

---

## Tech Stack

| Layer    | Technology              |
|----------|-------------------------|
| Frontend | React.js + Tailwind CSS |
| Backend  | Node.js + Express.js    |
| Database | MySQL                   |
| Auth     | JWT (session-based login)|

---

## Folder Structure

```
NIYONSENGA_EGIDE_NATIONAL_PRACTICAL_EXAM_2026/
└── sms-app/
    ├── README.md
    ├── frontend/               React.js frontend
    │   └── src/
    │       ├── api/            Axios API client
    │       ├── components/     AppLayout (sidebar + outlet)
    │       ├── context/        AuthContext (session management)
    │       └── pages/
    │           ├── LoginPage.jsx
    │           ├── ForgotPassword.jsx
    │           ├── StockInPage.jsx
    │           ├── StockOutPage.jsx
    │           └── ReportsPage.jsx
    └── backend/                Node.js + Express backend
        ├── config/             Database connection (MySQL)
        ├── controllers/        Business logic
        ├── database/           SQL schema
        ├── middleware/         JWT authentication
        └── routes/             API route definitions
```

---

## Installation & Setup

### 1. Install Dependencies

```bash
# Backend
cd sms-app/backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Open `sms-app/backend/.env` and set your MySQL credentials:

```env
PORT=5555
JWT_SECRET=exam_jwt_secret_change_in_production
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=SMS
DB_PORT=3306
```

> If your MySQL root user has a password, set it in `DB_PASSWORD=`

### 3. Initialize the Database

Open **phpMyAdmin** or **MySQL command line** and run the schema file:

```
sms-app/backend/database/schema.sql
```

This will:
- Drop and recreate the `SMS` database
- Create the `Users`, `StockIn`, and `StockOut` tables
- Insert the default `admin` user

### 4. Run the Application

**Backend** (port 5555):
```bash
cd sms-app/backend
npm run dev
```

**Frontend** (port 5173):
```bash
cd sms-app/frontend
npm run dev
```

Then open your browser at: **http://localhost:5173**

---

## Default Login Credentials

| Username | Password  |
|----------|-----------|
| admin    | admin123  |

---

## API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint                    | Description              | Auth Required |
|--------|-----------------------------|--------------------------|---------------|
| POST   | /api/auth/register          | Register a new user      | No            |
| POST   | /api/auth/login             | Login and receive token  | No            |
| POST   | /api/auth/forgot-password   | Reset user password      | No            |

### Stock In (`/api/stockin`)
| Method | Endpoint            | Description                        | Auth Required |
|--------|---------------------|------------------------------------|---------------|
| GET    | /api/stockin        | Get all StockIn records (+ search) | Yes           |
| POST   | /api/stockin        | Add a new StockIn record           | Yes           |
| PUT    | /api/stockin/:id    | Update a StockIn record            | Yes           |
| DELETE | /api/stockin/:id    | Delete a StockIn record            | Yes           |

### Stock Out (`/api/stockout`)
| Method | Endpoint            | Description                         | Auth Required |
|--------|---------------------|-------------------------------------|---------------|
| GET    | /api/stockout       | Get all StockOut records (+ search) | Yes           |
| POST   | /api/stockout       | Add a new StockOut record           | Yes           |
| PUT    | /api/stockout/:id   | Update a StockOut record            | Yes           |
| DELETE | /api/stockout/:id   | Delete a StockOut record            | Yes           |

### Reports (`/api/reports`)
| Method | Endpoint                      | Description                      | Auth Required |
|--------|-------------------------------|----------------------------------|---------------|
| GET    | /api/reports?date=YYYY-MM-DD  | Daily stock status report        | Yes           |

---

## Daily Stock Status Report

The report returns for each item on the selected date:

| Column           | Description                              |
|------------------|------------------------------------------|
| ItemName         | Name of the construction material        |
| TotalQuantityIn  | Total units received on that date        |
| TotalQuantityOut | Total units issued on that date          |
| RemainingQty     | TotalQuantityIn - TotalQuantityOut       |

---

## Features

- Session-based login with JWT tokens (8-hour expiry)
- Register new user accounts
- Reset forgotten passwords
- Full CRUD on StockIn records
- Full CRUD on StockOut records
- Live search on StockIn and StockOut tables
- Daily stock status report with remaining quantity per item
- Responsive UI (mobile + desktop)
- Logged-in username shown on every record (Recorded By)
