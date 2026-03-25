@echo off
setlocal EnableExtensions

REM ==============================================================
REM FinEdge one-click runner for Windows (microservices + frontend)
REM ==============================================================

set "ROOT_DIR=%~dp0"
set "MICRO_DIR=%ROOT_DIR%FinEdge_Microservices"
set "FRONTEND_DIR=%ROOT_DIR%FinEdge_Frontend"

echo.
echo [1/7] Checking required commands...
call :require_cmd java || goto :fail
call :require_cmd mvn || goto :fail
call :require_cmd node || goto :fail
call :require_cmd npm || goto :fail

echo.
echo [2/7] Validating folders and stopping stale processes...
if not exist "%MICRO_DIR%" (
  echo [ERROR] Missing folder: %MICRO_DIR%
  goto :fail
)
if not exist "%FRONTEND_DIR%" (
  echo [ERROR] Missing folder: %FRONTEND_DIR%
  goto :fail
)
if exist "%ROOT_DIR%STOP_FINEDGE_ALL.bat" (
  call "%ROOT_DIR%STOP_FINEDGE_ALL.bat"
) else (
  echo [WARN] STOP_FINEDGE_ALL.bat not found. Continuing without pre-clean.
)
call :ensure_ports_free 4200 8081 8082 8083 8761 8765 || goto :fail

echo.
echo [3/7] Building microservices (skip tests)...
pushd "%MICRO_DIR%"
call mvn clean install -DskipTests
if not %ERRORLEVEL%==0 (
  popd
  echo [ERROR] Microservices build failed.
  goto :fail
)
popd
echo [OK] Build complete.

echo.
echo [4/7] Starting Eureka server...
start "FinEdge - Eureka (8761)" /D "%MICRO_DIR%\eureka-server" cmd /k "mvn spring-boot:run"

echo Waiting for Eureka to become healthy...
call :wait_http "http://localhost:8761" 120
if not %ERRORLEVEL%==0 (
  echo [ERROR] Eureka did not become healthy in time.
  goto :fail
)
echo [OK] Eureka is up.

echo.
echo [5/7] Starting Auth, Account, and User services...
start "FinEdge - Auth Service (8081)" /D "%MICRO_DIR%\auth-service" cmd /k "mvn spring-boot:run"
start "FinEdge - Account Service (8082)" /D "%MICRO_DIR%\account-service" cmd /k "mvn spring-boot:run"
start "FinEdge - User Service (8083)" /D "%MICRO_DIR%\user-service" cmd /k "mvn spring-boot:run"
call :wait_port 8081 120 "Auth Service" || goto :fail
call :wait_port 8082 120 "Account Service" || goto :fail
call :wait_port 8083 120 "User Service" || goto :fail

echo.
echo [6/7] Starting API Gateway...
start "FinEdge - API Gateway (8765)" /D "%MICRO_DIR%\api-gateway" cmd /k "mvn spring-boot:run"
call :wait_port 8765 120 "API Gateway" || goto :fail

echo.
echo [7/7] Starting Angular frontend...
if not exist "%FRONTEND_DIR%\node_modules" (
  echo node_modules not found, installing npm packages...
  pushd "%FRONTEND_DIR%"
  call npm install
  if not %ERRORLEVEL%==0 (
    popd
    echo [ERROR] npm install failed.
    goto :fail
  )
  popd
)
start "FinEdge - Frontend (4200)" /D "%FRONTEND_DIR%" cmd /k "title FinEdge Frontend - 4200 && npx ng serve --open"

echo.
echo ==============================================================
echo FinEdge startup complete!
echo - Frontend:      http://localhost:4200 (browser will open automatically)
echo - Eureka:        http://localhost:8761
echo - API Gateway:   http://localhost:8765
echo.
echo Login: admin / admin123
echo ==============================================================
echo.
exit /b 0

:require_cmd
where %~1 >nul 2>&1
if not %ERRORLEVEL%==0 (
  echo [ERROR] Required command not found: %~1
  exit /b 1
)
echo [OK] %~1
exit /b 0

:wait_http
set "URL=%~1"
set "TIMEOUT=%~2"
powershell -NoProfile -ExecutionPolicy Bypass -Command "for($i=0;$i -lt %TIMEOUT%;$i++){try{$r=Invoke-WebRequest -UseBasicParsing '%URL%' -TimeoutSec 2; if($r.StatusCode -ge 200 -and $r.StatusCode -lt 500){exit 0}}catch{}; Start-Sleep -Seconds 1}; exit 1"
if not %ERRORLEVEL%==0 exit /b 1
exit /b 0

:wait_port
set "PORT=%~1"
set "TIMEOUT=%~2"
set "SERVICE=%~3"
echo Waiting for %SERVICE% on port %PORT%...
powershell -NoProfile -ExecutionPolicy Bypass -Command "for($i=0;$i -lt %TIMEOUT%;$i++){try{$client=New-Object Net.Sockets.TcpClient; $iar=$client.BeginConnect('127.0.0.1',%PORT%,$null,$null); if($iar.AsyncWaitHandle.WaitOne(700,$false)){ $client.EndConnect($iar); $client.Close(); exit 0 } $client.Close()}catch{}; Start-Sleep -Seconds 1}; exit 1"
if not %ERRORLEVEL%==0 (
  echo [ERROR] %SERVICE% did not open port %PORT% in time.
  exit /b 1
)
echo [OK] %SERVICE% is listening on %PORT%.
exit /b 0

:ensure_ports_free
set "PORT_LIST=%*"
echo Verifying required ports are free before startup...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ports='%PORT_LIST%'.Split(' ') | Where-Object { $_ -ne '' }; $busy=@(); foreach($p in $ports){ if(netstat -ano | Select-String -Pattern (':'+$p+'\\s+.*LISTENING')){ $busy+=$p } }; if($busy.Count -gt 0){ Write-Host ('Busy ports: ' + ($busy -join ', ')); exit 1 }"
if not %ERRORLEVEL%==0 (
  echo [ERROR] One or more required ports are still in use.
  exit /b 1
)
echo [OK] Required ports are free.
exit /b 0

:fail
echo.
echo Startup failed. Fix the error above and run RUN_FINEDGE_ALL.bat again.
exit /b 1
