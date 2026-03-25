# FinEdge CMD Run Steps (Microservices + Frontend)

This guide gives exact Command Prompt steps to run FinEdge without SQL setup details.

## What You Start

1. Eureka Server (service registry)
2. Auth Service
3. Account Service
4. User Service
5. API Gateway
6. Angular Frontend

## Ports and URLs

1. Eureka Server: http://localhost:8761
2. API Gateway: http://localhost:8765
3. Auth Service: http://localhost:8081
4. Account Service: http://localhost:8082
5. User Service: http://localhost:8083
6. Frontend: http://localhost:4200

## Startup Order (Important)

Use this exact order:

1. Eureka
2. Auth, Account, User
3. API Gateway
4. Frontend

## Method A: One Command (Recommended)

From project root:

Fast daily run (no build):

```bat
cd /d "D:\BMS\FinEdge Project"
RUN_FINEDGE_FAST.bat
```

Build + run (after code changes):

```bat
cd /d "D:\BMS\FinEdge Project"
RUN_FINEDGE_ALL.bat
```

To stop all:

```bat
cd /d "D:\BMS\FinEdge Project"
STOP_FINEDGE_ALL.bat
```

## Method B: Manual CMD Steps

Open separate CMD windows for each service.

### 1) Build all microservices

```bat
cd /d "D:\BMS\FinEdge Project\FinEdge_Microservices"
mvn clean install -DskipTests
```

### 2) Start Eureka first

```bat
cd /d "D:\BMS\FinEdge Project\FinEdge_Microservices\eureka-server"
mvn spring-boot:run
```

Wait until http://localhost:8761 is reachable.

### 3) Start Auth service

```bat
cd /d "D:\BMS\FinEdge Project\FinEdge_Microservices\auth-service"
mvn spring-boot:run
```

### 4) Start Account service

```bat
cd /d "D:\BMS\FinEdge Project\FinEdge_Microservices\account-service"
mvn spring-boot:run
```

### 5) Start User service

```bat
cd /d "D:\BMS\FinEdge Project\FinEdge_Microservices\user-service"
mvn spring-boot:run
```

### 6) Start API Gateway

```bat
cd /d "D:\BMS\FinEdge Project\FinEdge_Microservices\api-gateway"
mvn spring-boot:run
```

### 7) Start Frontend

```bat
cd /d "D:\BMS\FinEdge Project\FinEdge_Frontend"
npm install
npm start
```

## How to Check Everything is Up

1. Open Eureka dashboard: http://localhost:8761
2. Confirm registered apps:
   - AUTH-SERVICE
   - ACCOUNT-SERVICE
   - USER-SERVICE
   - API-GATEWAY
3. Open frontend: http://localhost:4200

## Default Login

1. Username: admin
2. Password: admin123

## Business Rules to Verify After Startup

Use this quick checklist for current microservices behavior:

1. Create a customer with opening balance and confirm statement history includes an `OPENING_BALANCE` entry.
2. Perform deposit/withdraw/transfer as customer and verify updated balance appears in manager/employee customer list (cross-service sync).
3. Confirm only manager can perform customer close action.
4. Confirm employee can only deactivate/reactivate non-closed customers.
5. Close a customer and verify:
   - status becomes `CLOSED`
   - login is blocked
   - account operations are blocked
   - reactivation is not allowed
6. In customer create/edit form, confirm:
   - initial balance accepts valid numeric values up to 2 decimals
   - invalid or oversized balance shows validation message
   - DOB picker max date is today minus 10 years

## Quick Troubleshooting (CMD)

### Port already in use

```bat
netstat -ano | findstr :8761
netstat -ano | findstr :8765
netstat -ano | findstr :8081
netstat -ano | findstr :8082
netstat -ano | findstr :8083
netstat -ano | findstr :4200
```

Kill PID:

```bat
taskkill /PID <PID> /F
```

### Rebuild and restart cleanly

```bat
cd /d "D:\BMS\FinEdge Project"
STOP_FINEDGE_ALL.bat
RUN_FINEDGE_ALL.bat
```
