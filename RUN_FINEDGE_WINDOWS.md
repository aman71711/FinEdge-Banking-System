# FinEdge Windows Setup and One-Click Run Guide

This guide is for running FinEdge reliably on Windows with MySQL root credentials:

- User: `root`
- Password: `YourPasswordHere`

## 1. Prerequisites

Install these tools and ensure they are available in `PATH`:

1. Java 17+
2. Maven 3.8+
3. Node.js 18+
4. MySQL Server 8.0+

Quick checks:

```bat
java -version
mvn -version
node -v
npm -v
```

## 2. MySQL Setup

If needed, set root password to `YourPasswordHere`:

```sql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'YourPasswordHere';
FLUSH PRIVILEGES;
```

Verify:

```bat
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root --password=YourPasswordHere -e "SELECT 1"
```

## 3. One-Click Startup

Choose one mode:

1. Fast start (no build, recommended for daily use):

```bat
RUN_FINEDGE_FAST.bat
```

2. Build + start (recommended after code changes):

```bat
RUN_FINEDGE_ALL.bat
```

To stop all app processes cleanly later:

```bat
STOP_FINEDGE_ALL.bat
```

What this script does:

1. Checks required tools (`java`, `mvn`, `node`, `npm`)
2. Stops stale FinEdge processes first (clean restart)
3. Builds all microservices (build mode only)
4. Starts Eureka first and waits until healthy
5. Starts auth + account + user and waits for ports
6. Starts API gateway and waits for port
7. Starts Angular frontend

## 4. Current Business Behavior (Microservices)

These are the current implemented rules:

1. Customer lifecycle is role-based:
   - Manager can close customer accounts.
   - Employee can deactivate/reactivate only for non-closed records.
2. `CLOSED` is permanent:
   - Closed customers cannot be reactivated.
   - Closed customers cannot log in.
   - Deposit/withdraw/transfer operations are blocked for non-`ACTIVE` accounts.
3. Statements include opening amount:
   - A new account can show an `OPENING_BALANCE` entry in statement history.
4. Cross-service balance consistency:
   - After deposit, withdraw, and transfer, account-service syncs updated balance to user-service so manager/employee customer lists show current balances.
5. Customer creation validation:
   - Initial balance enforces numeric and precision rules (up to 2 decimals) and configured max limits.
   - DOB selection is restricted to at least 10 years before today.

## 5. URLs

After startup:

1. Frontend: http://localhost:4200
2. Eureka: http://localhost:8761
3. API Gateway: http://localhost:8765

Default manager login:

- Username: `admin`
- Password: `admin123`

## 6. Troubleshooting

1. Port already in use warning:
   - Close old Java/Node terminals and re-run script.
2. MySQL auth error:
   - Confirm root password is `YourPasswordHere`.
3. `mysql` command not found:
   - Script auto-checks common install paths.
   - If custom install path, add MySQL `bin` folder to `PATH`.
4. Frontend build warnings about CSS budget:
   - This does not block `npm start` dev server.

## 7. Recommended Daily Use

1. Start MySQL service first.
2. Double-click `RUN_FINEDGE_FAST.bat` for daily runs.
3. Use `RUN_FINEDGE_ALL.bat` after backend/frontend code changes.
4. Wait for service windows to finish startup logs.
5. Open http://localhost:4200.
