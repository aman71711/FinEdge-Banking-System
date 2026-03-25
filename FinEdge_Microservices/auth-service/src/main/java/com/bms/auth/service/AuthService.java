package com.bms.auth.service;

import com.bms.auth.dao.ManagerDao;
import com.bms.auth.dao.EmployeeDao;
import com.bms.auth.dao.CustomerDao;
import com.bms.auth.model.Manager;
import com.bms.auth.model.Employee;
import com.bms.auth.model.Customer;
import com.bms.auth.security.JwtUtil;
import com.bms.auth.integration.UserServiceClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {

    private final ManagerDao managerDao;
    private final EmployeeDao employeeDao;
    private final CustomerDao customerDao;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;
    private final OtpService otpService;
    private final UserServiceClient userServiceClient;

    public AuthService(ManagerDao managerDao, EmployeeDao employeeDao, CustomerDao customerDao,
                       JwtUtil jwtUtil, PasswordEncoder passwordEncoder, OtpService otpService,
                       UserServiceClient userServiceClient) {
        this.managerDao = managerDao;
        this.employeeDao = employeeDao;
        this.customerDao = customerDao;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
        this.otpService = otpService;
        this.userServiceClient = userServiceClient;
    }
    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final int LOCKOUT_MINUTES = 15;

    private static class LoginAttemptInfo {
        int failedCount = 0;
        LocalDateTime lockedUntil = null;
    }

    private final Map<String, LoginAttemptInfo> loginAttempts = new ConcurrentHashMap<>();

    private void checkAccountLock(String userId) {
        LoginAttemptInfo info = loginAttempts.get(userId);
        if (info != null && info.lockedUntil != null) {
            if (LocalDateTime.now().isBefore(info.lockedUntil)) {
                long minutesLeft = java.time.Duration.between(LocalDateTime.now(), info.lockedUntil).toMinutes() + 1;
                throw new RuntimeException("Account is temporarily locked due to " + MAX_FAILED_ATTEMPTS
                        + " failed login attempts. Try again in " + minutesLeft + " minute(s).");
            } else {
                // Lock expired — reset
                loginAttempts.remove(userId);
            }
        }
    }

    private RuntimeException recordFailedAttempt(String userId) {
        LoginAttemptInfo info = loginAttempts.computeIfAbsent(userId, k -> new LoginAttemptInfo());
        info.failedCount++;
        int remaining = MAX_FAILED_ATTEMPTS - info.failedCount;

        if (info.failedCount >= MAX_FAILED_ATTEMPTS) {
            info.lockedUntil = LocalDateTime.now().plusMinutes(LOCKOUT_MINUTES);
            System.out.println();
            System.out.println("⚠️  ACCOUNT LOCKED: " + userId + " — too many failed attempts. Locked until "
                    + info.lockedUntil.format(DateTimeFormatter.ofPattern("HH:mm:ss")));
            System.out.println();
            return new RuntimeException("Account locked due to " + MAX_FAILED_ATTEMPTS
                    + " failed login attempts. Try again after " + LOCKOUT_MINUTES + " minutes.");
        } else {
            return new RuntimeException("Invalid ID or Password. " + remaining + " attempt(s) remaining before account is locked.");
        }
    }

    private void clearFailedAttempts(String userId) {
        loginAttempts.remove(userId);
    }

    // ========== LOGIN (2-Step with OTP) ==========

    public Map<String, Object> managerLogin(String username, String password) {
        if (username != null) username = username.trim();
        if (password != null) password = password.trim();

        checkAccountLock(username);

        Manager manager = managerDao.findByUsername(username);
        if (manager == null || !passwordEncoder.matches(password, manager.getPassword())) {
            throw recordFailedAttempt(username);
        }

        clearFailedAttempts(username);

        // Store user data in OTP metadata for later token generation
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("role", "MANAGER");
        metadata.put("username", manager.getUsername());
        metadata.put("id", manager.getUsername());

        String otpToken = otpService.generateOtp(manager.getUsername(), "LOGIN", metadata);

        Map<String, Object> result = new HashMap<>();
        result.put("otpRequired", true);
        result.put("otpToken", otpToken);
        result.put("message", "OTP has been sent. Please check the auth-service console.");
        return result;
    }

    public Map<String, Object> employeeLogin(String employeeId, String password) {
        if (employeeId != null) employeeId = employeeId.trim();
        if (password != null) password = password.trim();

        checkAccountLock(employeeId);

        Employee employee = employeeDao.findById(employeeId);
        if (employee == null || !passwordEncoder.matches(password, employee.getPassword())) {
            throw recordFailedAttempt(employeeId);
        }
        if ("INACTIVE".equals(employee.getStatus())) {
            throw new RuntimeException("Your account has been deactivated. Contact your manager.");
        }

        clearFailedAttempts(employeeId);

        Map<String, Object> metadata = new HashMap<>();
        metadata.put("role", "EMPLOYEE");
        metadata.put("id", employee.getEmployeeId());
        metadata.put("name", employee.getName());
        metadata.put("firstLogin", employee.isFirstLogin());

        String otpToken = otpService.generateOtp(employee.getEmployeeId(), "LOGIN", metadata);

        Map<String, Object> result = new HashMap<>();
        result.put("otpRequired", true);
        result.put("otpToken", otpToken);
        result.put("message", "OTP has been sent. Please check the auth-service console.");
        return result;
    }

    public Map<String, Object> customerLogin(String cifNumber, String password) {
        if (cifNumber != null) cifNumber = cifNumber.trim();
        if (password != null) password = password.trim();

        checkAccountLock(cifNumber);

        Customer customer = customerDao.findByCifNumber(cifNumber);
        if (customer == null || !passwordEncoder.matches(password, customer.getPassword())) {
            throw recordFailedAttempt(cifNumber);
        }
        if (!"ACTIVE".equals(customer.getStatus())) {
            throw new RuntimeException("Your account is not active. Please contact your bank.");
        }

        clearFailedAttempts(cifNumber);

        Map<String, Object> metadata = new HashMap<>();
        metadata.put("role", "CUSTOMER");
        metadata.put("id", customer.getCifNumber());
        metadata.put("name", customer.getCustomerName());
        metadata.put("accountNumber", customer.getAccountNumber());
        metadata.put("firstLogin", customer.isFirstLogin());
        metadata.put("isMinor", customer.getIsMinor());

        String otpToken = otpService.generateOtp(customer.getCifNumber(), "LOGIN", metadata);

        Map<String, Object> result = new HashMap<>();
        result.put("otpRequired", true);
        result.put("otpToken", otpToken);
        result.put("message", "OTP has been sent. Please check the auth-service console.");
        return result;
    }

    // ========== VERIFY LOGIN OTP ==========

    public Map<String, Object> verifyLoginOtp(String otpToken, String otp) {
        OtpService.OtpEntry entry = otpService.validateOtp(otpToken, otp);

        if (!"LOGIN".equals(entry.getPurpose())) {
            throw new RuntimeException("Invalid OTP type");
        }

        Map<String, Object> metadata = entry.getMetadata();
        String role = (String) metadata.get("role");
        String userId = (String) metadata.get("id");

        // Generate JWT token now that OTP is verified
        String token = jwtUtil.generateToken(userId, role);

        // Track last login time and sync to user-service
        try {
            if ("EMPLOYEE".equals(role)) {
                employeeDao.updateLastLogin(userId);
                userServiceClient.syncEmployeeLastLogin(userId);
            } else if ("CUSTOMER".equals(role)) {
                customerDao.updateLastLogin(userId);
                userServiceClient.syncCustomerLastLogin(userId);
            }
        } catch (Exception ignored) { }

        Map<String, Object> result = new HashMap<>(metadata);
        result.put("token", token);
        result.put("expiresAt", jwtUtil.getExpiration(token).getTime());
        return result;
    }

    // ========== TRANSACTION OTP ==========

    public Map<String, Object> sendTransactionOtp(String userId, String action, String amount) {
        Map<String, Object> metadata = new HashMap<>();
        if (action != null) metadata.put("action", action);
        if (amount != null) metadata.put("amount", amount);
        String otpToken = otpService.generateOtp(userId, "TRANSACTION", metadata);

        Map<String, Object> result = new HashMap<>();
        result.put("otpToken", otpToken);
        result.put("message", "OTP has been sent. Please check the auth-service console.");
        return result;
    }

    public boolean verifyTransactionOtp(String otpToken, String otp) {
        return otpService.validateTransactionOtp(otpToken, otp);
    }

    // ========== SYNC OPERATIONS (unchanged) ==========

    public void syncCustomer(Customer customer) {
        if (customer == null || customer.getCifNumber() == null || customer.getCifNumber().trim().isEmpty()) {
            throw new RuntimeException("Invalid customer payload for sync");
        }
        customerDao.upsertCustomer(customer);
    }

    public void syncEmployee(Employee employee) {
        if (employee == null || employee.getEmployeeId() == null || employee.getEmployeeId().trim().isEmpty()) {
            throw new RuntimeException("Invalid employee payload for sync");
        }
        employeeDao.upsertEmployee(employee);
    }

    public void syncCustomerStatus(String cifNumber, String status) {
        customerDao.updateStatus(cifNumber, status);
    }

    public void syncEmployeeStatus(String employeeId, String status) {
        employeeDao.updateStatus(employeeId, status);
    }

    public void syncCustomerPassword(String cifNumber, String encodedPassword, boolean firstLogin) {
        if (firstLogin) {
            customerDao.resetPassword(cifNumber, encodedPassword);
        } else {
            customerDao.updatePassword(cifNumber, encodedPassword);
        }
    }

    public void syncEmployeePassword(String employeeId, String encodedPassword, boolean firstLogin) {
        if (firstLogin) {
            employeeDao.resetPassword(employeeId, encodedPassword);
        } else {
            employeeDao.updatePassword(employeeId, encodedPassword);
        }
    }

    public void deleteCustomer(String cifNumber) {
        customerDao.delete(cifNumber);
    }

    public void deleteEmployee(String employeeId) {
        employeeDao.delete(employeeId);
    }

    // ========== PASSWORD MANAGEMENT (unchanged) ==========

    public void changeManagerPassword(String username, String oldPassword, String newPassword) {
        if (username != null) username = username.trim();
        if (oldPassword != null) oldPassword = oldPassword.trim();
        if (newPassword != null) newPassword = newPassword.trim();
        Manager manager = managerDao.findByUsername(username);
        if (manager == null || !passwordEncoder.matches(oldPassword, manager.getPassword())) {
            throw new RuntimeException("Invalid current password");
        }
        validatePassword(newPassword);
        managerDao.updatePassword(username, passwordEncoder.encode(newPassword));
    }

    public void changeEmployeePassword(String employeeId, String oldPassword, String newPassword) {
        if (oldPassword != null) oldPassword = oldPassword.trim();
        if (newPassword != null) newPassword = newPassword.trim();
        Employee employee = employeeDao.findById(employeeId);
        if (employee == null || !passwordEncoder.matches(oldPassword, employee.getPassword())) {
            throw new RuntimeException("Invalid current password");
        }
        validatePassword(newPassword);
        employeeDao.updatePassword(employeeId, passwordEncoder.encode(newPassword));
    }

    public void changeCustomerPassword(String cifNumber, String oldPassword, String newPassword) {
        if (oldPassword != null) oldPassword = oldPassword.trim();
        if (newPassword != null) newPassword = newPassword.trim();
        Customer customer = customerDao.findByCifNumber(cifNumber);
        if (customer == null || !passwordEncoder.matches(oldPassword, customer.getPassword())) {
            throw new RuntimeException("Invalid current password");
        }
        validatePassword(newPassword);
        customerDao.updatePassword(cifNumber, passwordEncoder.encode(newPassword));
    }

    public Map<String, Object> forgotCustomerPassword(String cifNumber, String email) {
        if (cifNumber != null) cifNumber = cifNumber.trim();
        if (email != null) email = email.trim();
        Customer customer = customerDao.findByCifNumber(cifNumber);
        if (customer == null) {
            throw new RuntimeException("Customer not found");
        }
        if (!customer.getEmail().equalsIgnoreCase(email)) {
            throw new RuntimeException("Email does not match our records");
        }
        String tempPassword = generateTempPassword();
        customerDao.resetPassword(cifNumber, passwordEncoder.encode(tempPassword));
        Map<String, Object> result = new HashMap<>();
        result.put("message", "Password has been reset. Your temporary password is: " + tempPassword);
        return result;
    }

    public Map<String, Object> forgotEmployeePassword(String employeeId, String email) {
        if (employeeId != null) employeeId = employeeId.trim();
        if (email != null) email = email.trim();
        Employee employee = employeeDao.findById(employeeId);
        if (employee == null) {
            throw new RuntimeException("Employee not found");
        }
        if (!employee.getEmail().equalsIgnoreCase(email)) {
            throw new RuntimeException("Email does not match our records");
        }
        String tempPassword = generateTempPassword();
        employeeDao.resetPassword(employeeId, passwordEncoder.encode(tempPassword));
        Map<String, Object> result = new HashMap<>();
        result.put("message", "Password has been reset. Your temporary password is: " + tempPassword);
        return result;
    }

    public Map<String, Object> validateSession(String token) {
        if (token == null || !jwtUtil.validateToken(token)) {
            throw new RuntimeException("Invalid or expired session");
        }
        Map<String, Object> result = new HashMap<>();
        result.put("valid", true);
        result.put("userId", jwtUtil.getUserId(token));
        result.put("role", jwtUtil.getRole(token));
        result.put("expiresAt", jwtUtil.getExpiration(token).getTime());
        return result;
    }

    private void validatePassword(String password) {
        if (password == null || password.length() < 8 || password.length() > 30) {
            throw new RuntimeException("Password must be 8-30 characters");
        }
        if (password.contains(" ")) {
            throw new RuntimeException("Password must not contain spaces");
        }
        if (!password.matches(".*[A-Z].*"))
            throw new RuntimeException("Password must contain at least 1 uppercase letter");
        if (!password.matches(".*[a-z].*"))
            throw new RuntimeException("Password must contain at least 1 lowercase letter");
        if (!password.matches(".*[0-9].*"))
            throw new RuntimeException("Password must contain at least 1 digit");
        if (!password.matches(".*[@#$%^&*!].*"))
            throw new RuntimeException("Password must contain at least 1 special character (@#$%^&*!)");
    }

    private String generateTempPassword() {
        String upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
        String lower = "abcdefghjkmnpqrstuvwxyz";
        String digits = "23456789";
        String special = "@#$!";
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder();
        sb.append(upper.charAt(random.nextInt(upper.length())));
        sb.append(lower.charAt(random.nextInt(lower.length())));
        sb.append(digits.charAt(random.nextInt(digits.length())));
        sb.append(special.charAt(random.nextInt(special.length())));
        String all = upper + lower + digits;
        for (int i = 0; i < 4; i++) {
            sb.append(all.charAt(random.nextInt(all.length())));
        }
        char[] arr = sb.toString().toCharArray();
        for (int i = arr.length - 1; i > 0; i--) {
            int j = random.nextInt(i + 1);
            char tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
        }
        return new String(arr);
    }
}
