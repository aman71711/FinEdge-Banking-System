<p align="center">
  <img src="https://img.shields.io/badge/Angular-17-DD0031?style=for-the-badge&logo=angular&logoColor=white" />
  <img src="https://img.shields.io/badge/Spring_Boot-3.2.2-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white" />
  <img src="https://img.shields.io/badge/Java-17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" />
  <img src="https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white" />
  <img src="https://img.shields.io/badge/Spring_Cloud-2023.x-6DB33F?style=for-the-badge&logo=spring&logoColor=white" />
  <img src="https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" />
</p>

<h1 align="center">🏦 FinEdge — Bank Management System</h1>

<p align="center">
  <strong>A production-grade, full-stack banking application built with Microservices Architecture</strong>
</p>

<p align="center">
  Built with ❤️ by <strong><a href="https://github.com/aman71711">Aman Singh</a></strong>
</p>

---

## 📌 About the Project

**FinEdge** is a comprehensive Bank Management System that simulates real-world banking operations — from customer account management to secure fund transfers with OTP verification. The application is built using a **Microservices Architecture** with **Spring Cloud** (Eureka Service Discovery + API Gateway) on the backend and **Angular 17** on the frontend.

It features **JWT-based authentication**, **BCrypt password hashing**, **role-based access control (RBAC)**, **two-factor authentication (OTP)**, **CAPTCHA protection**, **account locking after failed attempts**, and many more enterprise-grade security features.

> ⚡ **42+ features implemented** · **8 components enhanced** · **3 export formats** · **5 microservices** · **Production-ready UI/UX**

---

## 🛠️ Tech Stack

| Layer           | Technology                                         |
|-----------------|-----------------------------------------------------|
| **Frontend**    | Angular 17, TypeScript, CSS3, RxJS                  |
| **Backend**     | Spring Boot 3.2.2, Java 17, Spring Security, JWT    |
| **Database**    | MySQL 8.0                                            |
| **Cloud**       | Spring Cloud (Eureka Server, API Gateway)            |
| **Security**    | JWT (HMAC-SHA256), BCrypt, OTP, CAPTCHA, RBAC        |
| **Build Tools** | Maven (Backend), npm (Frontend)                      |
| **Exports**     | PDF (jsPDF), Excel (xlsx), CSV                       |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Angular 17 Frontend                     │
│                      (Port 4200)                            │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP (Bearer Token)
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                  API Gateway (Port 8765)                     │
│               Spring Cloud Gateway + CORS                    │
└──────────┬──────────┬──────────┬────────────────────────────┘
           │          │          │
           ▼          ▼          ▼
    ┌──────────┐ ┌──────────┐ ┌──────────┐
    │  Auth    │ │ Account  │ │  User    │
    │ Service  │ │ Service  │ │ Service  │
    │ (8081)   │ │ (8082)   │ │ (8083)   │
    └────┬─────┘ └────┬─────┘ └────┬─────┘
         │            │            │
         └────────────┼────────────┘
                      │  Registers
                      ▼
          ┌──────────────────────┐
          │   Eureka Server      │
          │   (Port 8761)        │
          │   Service Registry   │
          └──────────────────────┘
```

---

## 📁 Project Structure

```
FinEdge Project/
├── FinEdge_Frontend/               → Angular 17 SPA
│   └── src/app/
│       ├── components/             → 15+ Page components (Login, Dashboards, Transfers, etc.)
│       ├── services/               → HTTP API services (Auth, Account, Customer, Employee)
│       ├── interceptors/           → JWT Bearer token auto-injection
│       ├── guards/                 → Route protection + session expiry check
│       └── data/                   → Static data (400+ Indian cities)
│
├── FinEdge_Microservices/          → Spring Boot Microservices
│   ├── eureka-server/              → Service Registry (Port 8761)
│   ├── api-gateway/                → API Gateway + CORS (Port 8765)
│   ├── auth-service/               → Authentication + JWT + OTP (Port 8081)
│   ├── account-service/            → Deposits, Withdrawals, Transfers (Port 8082)
│   └── user-service/               → Customer & Employee CRUD (Port 8083)
│
├── RUN_FINEDGE_ALL.bat             → One-click startup script (Windows)
├── STOP_FINEDGE_ALL.bat            → One-click stop script (Windows)
└── README.md                       → You are here!
```

---

## 🔐 Roles & Access

| Role         | Login With              | Key Capabilities                                                                 |
|-------------|-------------------------|-----------------------------------------------------------------------------------|
| **Manager**  | Username + Password     | Full dashboard, manage employees, manage customers, close accounts, view stats    |
| **Employee** | Employee ID + Password  | Customer management, account creation, deactivate/reactivate customers, stats     |
| **Customer** | CIF Number + Password   | Balance card, deposits, withdrawals, fund transfers (with OTP), statements, profile |

---

## ✨ Key Features

### 🛡️ Security Features
- **JWT Authentication** — Stateless, HMAC-SHA256 signed tokens with configurable expiry
- **BCrypt Password Hashing** — All passwords stored as salted BCrypt hashes
- **Two-Factor Authentication (OTP)** — 6-digit OTP required for login and fund transfers
- **Canvas-Based CAPTCHA** — Anti-bot protection with visual noise and character distortion
- **Account Locking** — Auto-locks after 3 failed login attempts for 15 minutes
- **Session Timeout Warning** — 30-min inactivity timer with 60-second countdown warning modal
- **Role-Based Access Control** — Endpoint-level RBAC via Spring Security
- **Balance Masking** — Account balance hidden by default (toggle via eye icon)

### 💰 Banking Operations
- **Deposits & Withdrawals** — With OTP verification and receipt generation
- **Fund Transfers** — Inter-account transfers with beneficiary management
- **Saved Beneficiaries** — Save, nickname, and quick-select frequent transfer targets
- **Transaction Limits** — Per-transaction max ₹50,00,000, min balance ₹500
- **Minor Account Restrictions** — Savings only, no transfers, ₹5,000/day withdrawal cap
- **Opening Balance** — Appears as `OPENING_BALANCE` in transaction history

### 📊 Dashboard & Analytics
- **Time-Based Greeting** — Good Morning / Afternoon / Evening with user's name
- **Monthly Summary Cards** — Total deposits, withdrawals, and transaction count for the month
- **Last Login Display** — Shows previous login timestamp
- **Quick Action Cards** — One-click access to Deposit, Withdraw, Transfer, Statement, Profile
- **Recent Transactions Preview** — Last 5 transactions on dashboard with "View All" link
- **Manager/Employee Stats** — Customer and employee count, active/inactive breakdowns

### 📋 Transaction Management
- **Advanced Filtering** — By type, date range (presets + custom), amount range, search
- **Sorting** — By date, amount, or type with ascending/descending toggle
- **Export to PDF** — Professional A4 landscape statements with bank branding and page numbers
- **Export to Excel** — Formatted XLSX with optimized column widths
- **Export to CSV** — Standard CSV with UTF-8 encoding
- **Indian Currency Format** — ₹ symbol with Indian comma notation (e.g., ₹1,50,00,000)

### 👥 User Management
- **Customer CRUD** — Full lifecycle: Create → Active → Inactive → Closed (irreversible)
- **Employee CRUD** — Create, edit, toggle status, reset passwords
- **Pagination** — 10/25/50/100 rows per page with smart page navigation
- **Search** — Real-time search by CIF, name, phone, or account number
- **First Login Password Change** — Forced secure password change on first login
- **Password Strength Meter** — Real-time visual feedback during password creation

### 🎨 UI/UX
- **Glassmorphism Design** — Premium card designs with backdrop blur and gradients
- **Micro-Animations** — Smooth transitions, hover effects, pulse animations
- **Responsive Design** — Works on desktop, tablet, and mobile
- **Shimmer Loading States** — Elegant loading placeholders instead of spinners
- **Toast Notifications** — Non-intrusive success/error/warning messages
- **Confirmation Modals** — Backdrop blur + slide-up animation for destructive actions
- **Empty States** — Illustrated messages when no data is available

---

## 🚀 Getting Started

### Prerequisites

| Tool      | Version   | Check Command      |
|-----------|-----------|---------------------|
| Java      | 17+       | `java -version`     |
| Maven     | 3.8+      | `mvn -version`      |
| Node.js   | 18+       | `node -v`           |
| npm       | 9+        | `npm -v`            |
| MySQL     | 8.0+      | `mysql --version`   |
| Angular CLI | 17+     | `ng version`        |

### Database Setup

1. Make sure MySQL is running on `localhost:3306`
2. Databases are **auto-created** on first run (no manual setup needed):
   - `finedge_auth_db`
   - `finedge_account_db`
   - `finedge_user_db`

3. Update MySQL credentials in each microservice's `application.properties`:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=YOUR_PASSWORD
   ```

### Run the Application

#### Option 1: One-Click (Windows)

```bash
# Start all services
RUN_FINEDGE_ALL.bat

# Stop all services
STOP_FINEDGE_ALL.bat
```

#### Option 2: Manual Start (Start in Order!)

```bash
# 1. Build all microservices
cd FinEdge_Microservices
mvn clean install

# 2. Start Eureka Server (FIRST — wait until fully up)
cd eureka-server
mvn spring-boot:run
# Verify: http://localhost:8761

# 3. Start API Gateway
cd ../api-gateway
mvn spring-boot:run

# 4. Start Auth Service
cd ../auth-service
mvn spring-boot:run

# 5. Start Account Service
cd ../account-service
mvn spring-boot:run

# 6. Start User Service
cd ../user-service
mvn spring-boot:run

# 7. Start Angular Frontend
cd ../../FinEdge_Frontend
npm install
ng serve
```

Open **http://localhost:4200** 🎉

### Default Login

| Role     | Username | Password  |
|----------|----------|-----------|
| Manager  | `admin`  | `admin123` |

> Employees and Customers are created through the Manager/Employee dashboards with temporary passwords.

---

## 📊 API Endpoints

| Service         | Base URL             | Key Endpoints                                                    |
|----------------|----------------------|-------------------------------------------------------------------|
| **Auth**        | `/api/auth`          | `POST /login/{role}`, `POST /verify-otp`, `POST /change-password` |
| **Accounts**    | `/api/accounts`      | `POST /deposit`, `POST /withdraw`, `POST /transfer`, `GET /transactions/{cif}` |
| **Customers**   | `/api/customers`     | `GET /`, `POST /`, `PUT /{cif}`, `DELETE /{cif}`, `POST /toggle-status/{cif}` |
| **Employees**   | `/api/employees`     | `GET /`, `POST /`, `PUT /{id}`, `DELETE /{id}`, `POST /toggle-status/{id}` |

All endpoints (except auth) require `Authorization: Bearer <JWT>` header.

---

## 🔄 Data Flow Example — Fund Transfer

```
1. Customer clicks "Transfer" → Angular loads transfer component
2. Customer enters target account + amount → Validates beneficiary
3. Backend generates 6-digit OTP → Printed to console (dev mode)
4. Customer enters OTP → Backend validates against stored OTP map
5. AccountService.transfer() runs:
   ├── Validates: active accounts, sufficient balance, not self-transfer
   ├── Deducts from sender, adds to receiver
   ├── Creates TRANSFER record (sender) + CREDIT record (receiver)
   └── Syncs balances across account-service → user-service
6. Frontend shows success receipt with reference number
```

---

## 🧰 Business Rules

| Rule                   | Details                                              |
|------------------------|------------------------------------------------------|
| Minimum Balance        | ₹500 must be maintained at all times                 |
| Min Transaction Amount | ₹100 for deposit, withdrawal, and transfer           |
| Max Transaction Amount | ₹50,00,000 per transaction                           |
| Minor Accounts         | Age 10–17, Savings only, no transfers, ₹5,000/day withdrawal |
| Password Policy        | Min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char |
| Session Timeout        | 30 minutes of inactivity → auto logout               |
| Account Lock           | 3 failed attempts → locked for 15 minutes            |
| Customer Lifecycle     | ACTIVE → INACTIVE ↔ reactivate · CLOSED (permanent)  |

---

## 📂 Databases

| Microservice     | Database              | Purpose                           |
|------------------|-----------------------|-----------------------------------|
| Auth Service     | `finedge_auth_db`     | Managers, login credentials       |
| Account Service  | `finedge_account_db`  | Transactions, balances            |
| User Service     | `finedge_user_db`     | Customers, employees profiles     |

---

## 🐞 Notable Bug Fixes

- **Session Expiration** — JWT + frontend inactivity timer synced to prevent premature logouts
- **Balance Sync** — Post-transaction balances synced across microservices
- **Memory Leaks** — Proper timer and event listener cleanup in Angular components
- **Pagination Reset** — Fixed pagination not resetting when changing page size

---

## 📈 Project Stats

| Metric                  | Value              |
|-------------------------|--------------------|
| Total Features          | 42+                |
| Components Enhanced     | 8+                 |
| Export Formats           | 3 (PDF, Excel, CSV) |
| Security Features       | 8+                 |
| Microservices            | 5                  |
| UI Improvements          | 20+                |
| Bug Fixes Applied        | 8+                 |

---

## 🙋‍♂️ Author

**Aman Singh**
- GitHub: [@aman71711](https://github.com/aman71711)

---

## 📝 License

This project is for educational and portfolio purposes.

---

<p align="center">
  <strong>⭐ If you found this project helpful, give it a star!</strong>
</p>
