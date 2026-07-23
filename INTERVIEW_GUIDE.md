# 🎓 Hostel/PG Management System - Interview Quick Guide

This guide is specially structured to help you explain every technical concept and architectural decision in tech interviews!

---

## 1. 🏗️ High-Level Architecture
- **Tech Stack**: React (Vite) + Node.js (Express) + Prisma ORM (SQLite / MySQL) + JWT Authentication.
- **Pattern**: Modular REST API with Separation of Concerns (Routes -> Middleware -> Controllers -> Database ORM).

---

## 2. 🔐 Authentication & Role-Based Access Control (RBAC)
- **Concept Covered**: JWT (JSON Web Tokens) & Password Hashing.
- **How it works**:
  1. User submits email & password to `POST /api/auth/login`.
  2. `bcryptjs.compare()` verifies the hashed password in DB.
  3. `jsonwebtoken.sign()` issues a signed JWT containing payload (`id`, `email`, `role`).
  4. Client stores JWT in `localStorage` and sends it in HTTP headers: `Authorization: Bearer <token>`.
  5. Backend middleware `verifyToken` validates token, and `isAdmin` enforces authorization (`ADMIN` vs `TENANT`).

---

## 3. 🗄️ Database Design & Relational Models (One-to-Many & SQL Joins)
- **Models**:
  - `User` (Admin / Tenant profile)
  - `Room` (Room #, Capacity, Monthly Rent, Status)
  - `Allocation` (Maps Tenant -> Room check-in/out)
  - `RentPayment` (Records monthly rent, paid/pending status, due dates)
  - `Visitor` (Tracks visitors per tenant)
  - `Complaint` (Tracks maintenance tickets per tenant)
- **One-to-Many Relationships**:
  - 1 `Room` -> Many `Allocations` (A room holds multiple bed allocations).
  - 1 `User` (Tenant) -> Many `RentPayments`, `Visitors`, and `Complaints`.
- **SQL Joins in Prisma**:
  - Express controllers use Prisma `include` to execute optimized SQL JOIN queries (e.g. fetching tenants along with their active room allocation and latest payment status).

---

## 4. 🔍 Search, Filtering, and Pagination
- **Query Parameters**:
  - `GET /api/rooms?page=1&limit=10&search=101&status=AVAILABLE`
  - `GET /api/payments?status=PENDING`
- **Implementation**: Handled cleanly in Express controllers using SQL `LIKE` / Prisma `contains` and pagination offset (`skip = (page - 1) * limit`).

---

## 5. 📊 Dashboard Occupancy Statistics & Pending Rent Alerts
- **Occupancy Rate**: Computed dynamically as `(Occupied Beds / Total Capacity) * 100`.
- **Pending Rent Alerts**: Filter overdue/pending invoices and aggregate `SUM(amount)` to present high-priority warnings to the Admin.

---

## 🚀 How to Run Locally
1. **Backend**:
   ```bash
   cd backend
   npm install
   npx prisma db push
   node prisma/seed.js
   npm run dev
   ```
2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173`. Use **Admin Demo** (`admin@hostel.com` / `admin123`) or **Tenant Demo** (`rahul@gmail.com` / `tenant123`).
