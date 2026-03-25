# FinEdge Microservices Architecture

Decomposed version of the FinEdge monolith into 5 independent Spring Boot microservices.

## 🏗 Architecture

```
┌─────────────┐     ┌──────────────┐     ┌──────────────────┐
│   Angular    │────▶│  API Gateway │────▶│  Eureka Server   │
│  Frontend    │     │   (8765)     │     │    (8761)        │
│  (4200)      │     └──────┬───────┘     └──────────────────┘
└─────────────┘            │
                ┌──────────┼──────────┐
                ▼          ▼          ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │  Auth    │ │ Account  │ │  User    │
        │ Service  │ │ Service  │ │ Service  │
        │ (8081)   │ │ (8082)   │ │ (8083)   │
        └──────────┘ └──────────┘ └──────────┘
```

## 📦 Services

| Service         | Port | Database            | Responsibility                          |
|-----------------|------|---------------------|-----------------------------------------|
| Eureka Server   | 8761 | —                   | Service discovery & registry            |
| API Gateway     | 8765 | —                   | Request routing, CORS, load balancing   |
| Auth Service    | 8081 | `finedge_auth_db`   | Login, JWT, password management         |
| Account Service | 8082 | `finedge_account_db`| Deposit, withdraw, transfer, statements |
| User Service    | 8083 | `finedge_user_db`   | Customer & Employee CRUD, stats         |

## 🚀 Startup Order

> Services must be started in this exact order:

1. **Eureka Server** → Wait for dashboard at http://localhost:8761
2. **Auth Service** → Registers with Eureka
3. **Account Service** → Registers with Eureka
4. **User Service** → Registers with Eureka
5. **API Gateway** → Registers with Eureka

```bash
# Quick start (run each in a separate terminal)
cd eureka-server && mvn spring-boot:run
cd auth-service && mvn spring-boot:run
cd account-service && mvn spring-boot:run
cd user-service && mvn spring-boot:run
cd api-gateway && mvn spring-boot:run
```

## 🔀 API Gateway Routes

| Path Pattern         | Routed To       |
|----------------------|-----------------|
| `/api/auth/**`       | Auth Service    |
| `/api/account/**`    | Account Service |
| `/api/customers/**`  | User Service    |
| `/api/employees/**`  | User Service    |

## 🔐 Security

- **JWT** shared across all services (same secret key)
- Token expiration: **1 hour** (3600000ms)
- Auth Service generates tokens; other services validate them
- Each service has its own `JwtAuthFilter` for token validation

## 🗃 Database

Each service has its own isolated MySQL database (auto-created on startup):

```
finedge_auth_db     → managers, employees, customers (auth data)
finedge_account_db  → customers (balance), transactions
finedge_user_db     → employees, customers (CRUD data)
```

## 📋 Build

```bash
# Build everything from parent
mvn clean install

# Build individual service
cd auth-service && mvn clean package
```

## 🧭 Current Business Semantics

1. Customer status model: `ACTIVE` allows login and transactions, `INACTIVE` blocks login and transactions, and `CLOSED` is permanent (cannot be reactivated).
2. Role controls: manager can close customer accounts; employee can deactivate/reactivate non-closed customers.
3. Statement history may include `OPENING_BALANCE` for newly opened accounts.
4. After deposit/withdraw/transfer, account-service syncs updated balances to user-service for manager/employee views.
