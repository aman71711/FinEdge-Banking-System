# FinEdge Bank Management System — Project Guide

> Use this file for your **viva preparation** and to understand how every part of the project works.

---

## 1. Project Overview

**Project Name:** FinEdge — Bank Management System  
**Purpose:** A full-stack web application for managing bank operations including customer accounts, employee management, deposits, withdrawals, fund transfers, and transaction history.

### Current Microservices Behavior (Latest)

1. Customer lifecycle is status-driven: `ACTIVE`, `INACTIVE`, `CLOSED`.
2. `CLOSED` is permanent in microservices mode (no reactivation).
3. Only `ACTIVE` customers can log in and perform account transactions.
4. Manager can close customer accounts; employee can deactivate/reactivate non-closed customers.
5. Customer statement history can include `OPENING_BALANCE` when account is opened with initial amount.
6. After deposit/withdraw/transfer, balance is synced from account-service to user-service so management views remain consistent.

**Tech Stack:**
| Layer      | Technology                  | Version  |
|------------|-----------------------------|----------|
| Frontend   | Angular (Standalone Components) | 17+  |
| Backend    | Spring Boot (Java)          | 3.2.2    |
| Security   | Spring Security + JWT (jjwt) + BCrypt | 0.12.6 |
| Database   | MySQL                       | 8.0      |
| Build Tool | Maven (backend), npm (frontend) | —    |
| Language   | Java 17, TypeScript         | —        |

---

## 2. How the Project is Structured

```
FinEdge Project/
├── FinEdge_Backend/                ← Java Spring Boot (REST API server)
│   └── src/main/java/com/bms/
│       ├── BankManagementApplication.java   ← Entry point (starts the server)
│       ├── config/                          ← CORS configuration (empty — moved to SecurityConfig)
│       ├── security/                        ← ★ JWT auth, Spring Security config, BCrypt
│       ├── exception/                       ← ★ Global exception handler
│       ├── controller/                      ← REST API endpoints
│       ├── dao/                             ← Database access (SQL queries)
│       ├── model/                           ← Data classes (Java POJOs)
│       └── service/                         ← Business logic
│   └── src/main/resources/
│       ├── application.properties           ← Database + JWT configuration
│       └── schema.sql                       ← Creates tables on startup (BCrypt-hashed passwords)
│
├── FinEdge_Frontend/               ← Angular (UI in browser)
│   └── src/app/
│       ├── components/                      ← All page components (UI)
│       ├── services/                        ← HTTP calls to backend API
│       ├── interceptors/                    ← ★ JWT Bearer token interceptor
│       ├── guards/                          ← Route protection (login + JWT expiry check)
│       ├── data/                            ← Static data (Indian cities list)
│       └── app.routes.ts                    ← URL routing configuration
```

---

## 3. What Each Backend Layer Does

### 3.1 `model/` — Data Models (POJOs)
These are plain Java classes that represent the database tables in code.

| Model File         | Represents        | Key Fields |
|--------------------|--------------------|------------|
| `Customer.java`    | A bank customer    | cifNumber, accountNumber, customerName, balance, accountType, etc. |
| `Employee.java`    | A bank employee    | employeeId, name, email, designation, status |
| `Manager.java`     | Branch manager     | username, password |
| `Transaction.java` | A single transaction | referenceNumber, accountNumber, transactionType, amount, balanceAfter, targetAccount |

### 3.2 `dao/` — Data Access Objects (Database Queries)
This layer talks **directly to MySQL** using `JdbcTemplate`. Each DAO has an **interface** and an **implementation**.

| DAO File              | What It Does |
|-----------------------|--------------|
| `CustomerDaoImpl.java`  | INSERT/UPDATE/DELETE/SELECT on `customers` table |
| `EmployeeDaoImpl.java`  | INSERT/UPDATE/DELETE/SELECT on `employees` table |
| `TransactionDaoImpl.java` | INSERT/SELECT on `transactions` table, generates reference numbers |
| `ManagerDaoImpl.java`   | SELECT on `managers` table (login only) |

**How it connects to MySQL:** Spring Boot reads `application.properties` and creates a `JdbcTemplate` bean automatically. DAOs use `@Repository` annotation and get the JdbcTemplate injected.

### 3.3 `service/` — Business Logic
This is where all the **rules and validations** live.

| Service File          | What It Does |
|-----------------------|--------------|
| `AccountService.java`  | Deposit, withdraw, transfer logic. Checks minimum balance (₹500), minimum transaction (₹100), minor limits (₹5000/day withdrawal). Creates transaction records. |
| `CustomerService.java` | Create/update/delete customers. Generates CIF numbers and account numbers. Validates Aadhaar, PAN, etc. Calculates age from DOB. **Hashes passwords with BCrypt.** |
| `EmployeeService.java` | Create/update/delete employees. Generates employee IDs. **Hashes passwords with BCrypt.** |
| `AuthService.java`     | Login for all 3 roles using **JWT tokens + BCrypt password matching**. Password change. Forgot password. Session validation. |

### 3.4 `controller/` — REST API Endpoints
These receive HTTP requests from the frontend and call the services.

| Controller File          | Base URL          | Key Endpoints |
|--------------------------|-------------------|---------------|
| `AccountController.java`  | `/api/accounts`  | POST `/deposit`, POST `/withdraw`, POST `/transfer`, GET `/balance/{cif}`, GET `/transactions/{cif}` |
| `CustomerController.java` | `/api/customers` | GET `/`, POST `/`, PUT `/{cif}`, DELETE `/{cif}`, POST `/toggle-status/{cif}`, POST `/reset-password/{cif}` |
| `EmployeeController.java` | `/api/employees` | GET `/`, POST `/`, PUT `/{id}`, DELETE `/{id}`, POST `/toggle-status/{id}`, POST `/reset-password/{id}` |
| `AuthController.java`     | `/api/auth`      | POST `/login/{role}`, POST `/change-password/{role}`, POST `/forgot-password/{role}`, POST `/validate`, POST `/logout` |

### 3.5 `security/` — Authentication & Authorization ★ NEW
| File | Purpose |
|------|---------|
| `JwtUtil.java` | Generates JWT tokens (HMAC-SHA256), validates tokens, extracts userId and role from claims |
| `JwtAuthFilter.java` | Spring filter that runs on every request — extracts Bearer token from header, validates JWT, sets Spring Security context |
| `SecurityConfig.java` | Spring Security config — stateless sessions, RBAC rules (which roles can access which endpoints), CORS, BCryptPasswordEncoder bean |

### 3.6 `exception/` — Error Handling ★ NEW
| File | Purpose |
|------|---------|
| `GlobalExceptionHandler.java` | Catches all exceptions centrally — RuntimeException→400, AccessDeniedException→403, Exception→500 |

### 3.7 `config/` — Configuration
| File | Purpose |
|------|---------|
| `CorsConfig.java` | Empty — CORS has been moved to `SecurityConfig.java` to work properly with Spring Security |
| `DataInitializer.java` ★ NEW | `CommandLineRunner` that runs on every startup — checks if the default manager password is properly BCrypt-hashed. If the password is plain text or an invalid hash, it re-encodes it using `PasswordEncoder`. Uses `JdbcTemplate` directly (not DAO) to avoid bean dependency issues |

---

## 4. What Each Frontend Layer Does

### 4.1 `services/` — API Communication
These use Angular's `HttpClient` to call the backend REST APIs.

| Service File          | Talks To                | Methods |
|-----------------------|------------------------|---------|
| `auth.service.ts`     | `/api/auth/*`          | login(), changePassword(), forgotPassword(), logout(), getUser(), getRole(), **getToken(), isTokenExpired(), sessionExpiredLogout()** |
| `customer.service.ts` | `/api/customers/*`     | getAll(), create(), update(), delete(), search(), getStats() |
| `employee.service.ts` | `/api/employees/*`     | getAll(), create(), update(), delete(), getStats() |
| `account.service.ts`  | `/api/accounts/*`      | deposit(), withdraw(), transfer(), getBalance(), getTransactions() |

### 4.2 `interceptors/` — HTTP Security ★ NEW
| File | Purpose |
|------|---------|
| `auth.interceptor.ts` | Automatically attaches `Authorization: Bearer <JWT>` header to every API request. On 401/403 response, clears session and redirects to login |

### 4.2 `components/` — UI Pages

| Component                    | Route                          | What It Shows |
|-----------------------------|--------------------------------|---------------|
| `login`                     | `/login`                       | Login form with role selection (Manager/Employee/Customer) |
| `forgot-password`           | `/forgot-password`             | Password recovery via email verification |
| `change-password`           | `/change-password`             | First-login forced password change with strength meter |
| `manager-dashboard`         | `/manager`                     | Manager home: employee/customer stats + quick actions |
| `employee-list`             | `/manager/employees`           | Table of all employees with add/edit/delete/reset password |
| `customer-list`             | `/manager/customers` or `/employee/customers` | Table of all customers with actions |
| `customer-form`             | `.../customers/add` or `.../customers/edit/:cif` | Form to create or edit a customer |
| `employee-dashboard`        | `/employee`                    | Employee home: customer stats + quick actions |
| `customer-dashboard`        | `/customer`                    | Customer home: balance card + quick action links |
| `deposit`                   | `/customer/deposit`            | Deposit money form |
| `withdraw`                  | `/customer/withdraw`           | Withdraw money form |
| `transfer`                  | `/customer/transfer`           | Fund transfer form |
| `transactions`              | `/customer/transactions`       | Transaction history table |
| `profile`                   | `/customer/profile`            | View/edit personal details + change password |
| `navbar`                    | *(shown on all pages)*         | Navigation bar with role-specific links |

### 4.3 `guards/` — Route Protection
| File | Purpose |
|------|---------|
| `auth.guard.ts` | Prevents access to pages if user is not logged in **or if JWT token has expired**. Redirects to `/login`. Also prevents navigation during forced password change. On expired tokens, shows "Session expired" message on login page. |

### 4.4 `data/` — Static Data
| File | Purpose |
|------|---------|
| `indian-cities.ts` | Array of 400+ Indian city names for the city autocomplete dropdown |

---

## 5. Database Tables (MySQL)

### 5.1 `managers`
| Column   | Type         | Purpose |
|----------|--------------|---------|
| id       | INT (PK)     | Auto-generated ID |
| username | VARCHAR(50)  | Login username |
| password | VARCHAR(100) | Login password **(BCrypt-hashed)** |

**Default login:** username = `admin`, password = `admin123` (plain text in `schema.sql`, auto-hashed by `DataInitializer` at startup)

### 5.2 `employees`
| Column      | Type         | Purpose |
|-------------|--------------|---------|
| employee_id | VARCHAR(20) (PK) | e.g. EMP10001 |
| name        | VARCHAR(100) | Full name |
| email       | VARCHAR(100) | Unique email |
| password    | VARCHAR(100) | Login password **(BCrypt-hashed)** — temp on creation |
| designation | VARCHAR(50)  | Clerk, Cashier, Loan Officer, Branch Manager |
| status      | VARCHAR(10)  | ACTIVE / INACTIVE |
| first_login | BOOLEAN      | TRUE = must change password |

### 5.3 `customers`
| Column          | Type           | Purpose |
|-----------------|----------------|---------|
| cif_number      | VARCHAR(20) (PK) | Customer ID, e.g. CIF1000001 |
| account_number  | VARCHAR(20)    | e.g. ACC20260312001 |
| customer_name   | VARCHAR(100)   | Full name |
| email           | VARCHAR(100)   | Unique email |
| password        | VARCHAR(100)   | Login password **(BCrypt-hashed)** |
| phone           | VARCHAR(15)    | 10-digit Indian mobile |
| dob / age       | DATE / INT     | Date of birth + calculated age |
| gender          | VARCHAR(10)    | Male/Female/Other |
| city            | VARCHAR(50)    | City name |
| account_type    | VARCHAR(20)    | Savings / Current |
| balance         | DECIMAL(15,2)  | Current balance |
| aadhaar_number  | VARCHAR(12)    | 12-digit unique |
| pan_number      | VARCHAR(10)    | ABCDE1234F format |
| ifsc_code       | VARCHAR(11)    | Bank IFSC code |
| is_minor        | BOOLEAN        | TRUE if age < 18 |
| first_login     | BOOLEAN        | TRUE = must change password |
| created_by      | VARCHAR(20)    | Employee/Manager who created |

### 5.4 `transactions`
| Column            | Type           | Purpose |
|-------------------|----------------|---------|
| transaction_id    | INT (PK)       | Auto-generated |
| reference_number  | VARCHAR(30)    | e.g. TXN202603120001 |
| account_number    | VARCHAR(20)    | Which account this belongs to |
| transaction_type  | VARCHAR(20)    | DEPOSIT / WITHDRAWAL / TRANSFER / CREDIT |
| amount            | DECIMAL(15,2)  | Transaction amount |
| balance_after     | DECIMAL(15,2)  | Balance after this transaction |
| target_account    | VARCHAR(20)    | For transfers: the other account |
| description       | VARCHAR(200)   | Transaction note |

---

## 6. How Data Flows (Example: Fund Transfer)

```
1. Customer clicks "Transfer" → Angular opens transfer.component.ts
2. Customer fills: target account, amount, clicks Submit
3. Frontend calls: POST http://localhost:8080/api/accounts/transfer
   Body: { cifNumber, targetAccount, amount, description }
4. AccountController receives the request
5. AccountService.transfer() runs:
   - Finds sender by CIF number
   - Finds receiver by account number
   - Checks: active accounts, sufficient balance, min ₹100, not self-transfer
   - Deducts from sender, adds to receiver
   - Creates 2 transaction records (TRANSFER for sender, CREDIT for receiver)
   - Returns reference number + new balance
6. Frontend shows success receipt with details
```

---

## 7. Key Business Rules

| Rule | Details |
|------|---------|
| Minimum Balance | ₹500 must be maintained at all times |
| Minimum Transaction | ₹100 for deposit/withdrawal/transfer |
| Maximum Deposit | ₹50,00,000 per transaction |
| Minor Accounts | Age 10-17, Savings only, no transfers, ₹5000/day withdrawal limit |
| First Login | Temp password must be changed before accessing any page |
| Password Rules | Min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char |
| **JWT Token** | **15-minute expiry, HMAC-SHA256 signed, stateless sessions** |
| **Password Hashing** | **BCrypt (via Spring Security BCryptPasswordEncoder)** |
| **Session Timeout** | **15-minute inactivity timer + JWT expiry — auto-logout** |

---

## 8. Three User Roles

| Role | Login With | Can Do |
|------|-----------|--------|
| **Branch Manager** | Username + Password (admin/admin123) | Manage employees, manage customers, open accounts |
| **Employee** | Employee ID + Password | Manage customers, open accounts |
| **Customer** | CIF Number + Password | Deposit, withdraw, transfer, view statements, update profile |

---

## 9. How to Run on Office VDI (MySQL 8.0)

### Step 1: Change MySQL Connection
Open this file:
```
bank-management-backend/src/main/resources/application.properties
```

Change these 2 lines:
```properties
# CURRENT (your laptop):
spring.datasource.username=root
spring.datasource.password=YourPasswordHere

# CHANGE TO (office VDI):
spring.datasource.username=root
spring.datasource.password=YourPasswordHere
```

**Keep everything else the same.** The database `bank_management` will be created automatically because of `createDatabaseIfNotExist=true` in the URL.

### Step 2: Make Sure MySQL is Running
On VDI, open Command Prompt and check:
```cmd
mysql -u root -p"YourPasswordHere" -e "SELECT 1"
```
If this works, MySQL is running. If not, start the MySQL service:
```cmd
net start MySQL80
```

### Step 3: Start the Backend
Open terminal in `bank-management-backend` folder:
```cmd
mvn spring-boot:run
```
Wait until you see: `Started BankManagementApplication in X seconds`
Backend runs on: **http://localhost:8080**

### Step 4: Start the Frontend
Open another terminal in `bank-management-frontend` folder:
```cmd
npm install
ng serve
```
Frontend runs on: **http://localhost:4200**

### Step 5: Open in Browser
Go to: **http://localhost:4200/login**
Login as Manager: username = `admin`, password = `admin123`

### If Port 8080 is Busy
Add this to `application.properties`:
```properties
server.port=8081
```
Then update the frontend API URL in `bank-management-frontend/src/app/services/*.service.ts` — change `localhost:8080` to `localhost:8081` in all service files.

### Prerequisites on VDI
- **Java 17+** — check with `java -version`
- **Maven** — check with `mvn -version`
- **Node.js 18+** — check with `node -v`
- **npm** — check with `npm -v`
- **Angular CLI** — install with `npm install -g @angular/cli`
- **MySQL 8.0** — already available per your info

---

## 10. Common Viva Questions & Answers

**Q: What architecture does this project follow?**
A: 3-tier architecture — Frontend (Angular) → Backend REST API (Spring Boot) → Database (MySQL). The backend follows MVC pattern with Controller, Service, and DAO layers.

**Q: How does frontend communicate with backend?**
A: Angular's HttpClient sends HTTP requests (GET, POST, PUT, DELETE) to Spring Boot REST endpoints. CORS is configured to allow cross-origin requests from port 4200 to 8080.

**Q: How does backend connect to MySQL?**
A: Spring Boot uses JDBC with `spring-boot-starter-jdbc`. Connection details (URL, username, password) are in `application.properties`. Spring auto-creates a `JdbcTemplate` bean which DAOs use to run SQL queries.

**Q: Why JdbcTemplate instead of JPA/Hibernate?**
A: JdbcTemplate gives direct control over SQL queries, making it simpler to understand and debug. It's lightweight and suitable for a training project where understanding SQL is important.

**Q: How are tables created?**
A: `schema.sql` in the resources folder runs automatically on startup (`spring.sql.init.mode=always`). It uses `CREATE TABLE IF NOT EXISTS` so tables aren't recreated if they already exist.

**Q: How is security handled?**
A: **JWT-based stateless authentication with Spring Security.** On login, the backend validates the password using BCrypt and returns a signed JWT token (HMAC-SHA256, 15-min expiry). The Angular frontend stores this token in `localStorage` and attaches it to every API request via an HTTP interceptor (`Authorization: Bearer <token>`). Spring Security's `JwtAuthFilter` validates the token on every request and enforces role-based access control (RBAC): `/api/employees/**` → MANAGER only, `/api/customers/**` → MANAGER/EMPLOYEE, `/api/account/**` → CUSTOMER only. All passwords are stored as BCrypt hashes. Sessions expire after 15 minutes of inactivity or JWT token expiry.

**Q: What is JWT and why is it used?**
A: JWT (JSON Web Token) is a compact, self-contained token format for securely transmitting information. We use it instead of server-side sessions because: (1) it's stateless — the server doesn't store session data, (2) it contains user info (userId, role) in the payload, (3) it's signed with HMAC-SHA256 so it can't be tampered with, (4) it has a built-in expiration mechanism.

**Q: What is BCrypt?**
A: BCrypt is a password hashing algorithm that's intentionally slow (to resist brute-force attacks) and includes a random salt with each hash. Even if two users have the same password, their BCrypt hashes will be different. We use Spring Security's `BCryptPasswordEncoder`.

**Q: What is a CIF number?**
A: Customer Information File number — a unique identifier for each bank customer (e.g., CIF1000001). It's generated automatically when creating a customer.

**Q: How do transactions work internally?**
A: For transfers, TWO transaction records are created — a TRANSFER record for the sender and a CREDIT record for the receiver. Both accounts' balances are updated in a single database transaction using `@Transactional`.

**Q: What validations exist?**
A: Frontend validates format (email, phone, Aadhaar, PAN patterns). Backend validates business rules (minimum balance, transaction limits, account status, minor restrictions). Both layers validate to prevent bypassing via API calls.

**Q: What is the role of Guards in Angular?**
A: `AuthGuard` checks if a user is logged in **and if the JWT token has not expired** before allowing access to protected routes. If not logged in or token is expired, it redirects to the login page with a "Session expired" message. It also prevents navigation away from the change-password page during first login.

**Q: What is the HTTP Interceptor?**
A: The `auth.interceptor.ts` is an Angular functional interceptor registered via `withInterceptors()`. It automatically attaches the `Authorization: Bearer <token>` header to every outgoing API request (except `/api/auth/*` endpoints). If the backend responds with 401 or 403, the interceptor clears the session and redirects to login.

**Q: How does session management work?**
A: Two mechanisms: (1) **JWT token expiry** — the token expires after 15 minutes (configured in `application.properties` as `jwt.expiration=900000` ms). The auth guard checks this before every navigation. (2) **Inactivity timer** — the frontend starts a 15-minute timer that resets on user activity (mouse, keyboard, scroll, touch). If no activity for 15 minutes, the user is automatically logged out.

**Q: What happens when a session expires?**
A: The user is automatically redirected to the login page with the query parameter `?sessionExpired=true`, which displays a yellow warning banner: "Your session has expired. Please sign in again."
