@echo off
setlocal EnableExtensions EnableDelayedExpansion

echo Stopping FinEdge services on ports: 4200, 8081, 8082, 8083, 8761, 8765

call :kill_port 4200 "Frontend"
call :kill_port 8081 "Auth Service"
call :kill_port 8082 "Account Service"
call :kill_port 8083 "User Service"
call :kill_port 8761 "Eureka"
call :kill_port 8765 "API Gateway"

echo.
echo Stop command completed.
exit /b 0

:kill_port
set "PORT=%~1"
set "NAME=%~2"
set "FOUND=0"
set "SEEN_PIDS=;"
for /f "tokens=5" %%P in ('netstat -ano ^| findstr /R /C:":%PORT% .*LISTENING"') do (
  set "FOUND=1"
  set "CUR_PID=%%P"
  call :kill_pid_if_new
)
if "!FOUND!"=="0" (
  echo [INFO] %NAME% on port %PORT% is not running.
) else (
  call :wait_port_down %PORT% 20 "%NAME%"
)
exit /b 0

:kill_pid_if_new
echo !SEEN_PIDS! | findstr /C:";!CUR_PID!;" >nul
if !ERRORLEVEL! EQU 0 exit /b 0
set "SEEN_PIDS=!SEEN_PIDS!!CUR_PID!;"
echo [INFO] Stopping %NAME% on port %PORT% (PID !CUR_PID!)
taskkill /PID !CUR_PID! /F >nul 2>&1
if not !ERRORLEVEL! EQU 0 (
  echo [WARN] Could not stop PID !CUR_PID! for %NAME%. Try running terminal as Administrator.
)
exit /b 0

:wait_port_down
set "PORT=%~1"
set "TIMEOUT=%~2"
set "NAME=%~3"
powershell -NoProfile -ExecutionPolicy Bypass -Command "for($i=0;$i -lt %TIMEOUT%;$i++){ $isListening = netstat -ano | Select-String -Pattern ':%PORT%\s+.*LISTENING'; if(-not $isListening){ exit 0 }; Start-Sleep -Seconds 1 }; exit 1"
if not %ERRORLEVEL%==0 (
  echo [WARN] %NAME% may still be running on port %PORT%.
) else (
  echo [OK] %NAME% stopped on port %PORT%.
)
exit /b 0
