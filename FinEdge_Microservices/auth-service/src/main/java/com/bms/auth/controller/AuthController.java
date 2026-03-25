package com.bms.auth.controller;

import com.bms.auth.model.Customer;
import com.bms.auth.model.Employee;
import com.bms.auth.service.AuthService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final String internalApiKey;

    public AuthController(AuthService authService,
                          @Value("${internal.api.key:FinEdgeInternalSyncKey2026!}") String internalApiKey) {
        this.authService = authService;
        this.internalApiKey = internalApiKey;
    }

    private boolean isInternalRequestAllowed(String providedKey) {
        return providedKey != null && providedKey.equals(internalApiKey);
    }

    // ========== LOGIN (Step 1 — validate credentials, send OTP) ==========

    @PostMapping("/manager/login")
    public ResponseEntity<?> managerLogin(@RequestBody Map<String, String> body) {
        try {
            Map<String, Object> result = authService.managerLogin(body.get("username"), body.get("password"));
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/employee/login")
    public ResponseEntity<?> employeeLogin(@RequestBody Map<String, String> body) {
        try {
            Map<String, Object> result = authService.employeeLogin(body.get("employeeId"), body.get("password"));
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/customer/login")
    public ResponseEntity<?> customerLogin(@RequestBody Map<String, String> body) {
        try {
            Map<String, Object> result = authService.customerLogin(body.get("cifNumber"), body.get("password"));
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ========== LOGIN (Step 2 — verify OTP, issue JWT) ==========

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyLoginOtp(@RequestBody Map<String, String> body) {
        try {
            Map<String, Object> result = authService.verifyLoginOtp(body.get("otpToken"), body.get("otp"));
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ========== TRANSACTION OTP ==========

    @PostMapping("/transaction/send-otp")
    public ResponseEntity<?> sendTransactionOtp(@RequestBody Map<String, String> body) {
        try {
            String userId = body.get("userId");
            String action = body.get("action");
            String amount = body.get("amount");
            Map<String, Object> result = authService.sendTransactionOtp(userId, action, amount);
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/transaction/verify-otp")
    public ResponseEntity<?> verifyTransactionOtp(@RequestBody Map<String, String> body) {
        try {
            authService.verifyTransactionOtp(body.get("otpToken"), body.get("otp"));
            return ResponseEntity.ok(Map.of("valid", true));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ========== INTERNAL SYNC ENDPOINTS (unchanged) ==========

    @PostMapping("/internal/customers/sync")
    public ResponseEntity<?> syncCustomer(@RequestHeader(value = "X-Internal-Key", required = false) String internalKey,
                                          @RequestBody Customer customer) {
        if (!isInternalRequestAllowed(internalKey)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            authService.syncCustomer(customer);
            return ResponseEntity.ok(Map.of("message", "Customer synced"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/internal/employees/sync")
    public ResponseEntity<?> syncEmployee(@RequestHeader(value = "X-Internal-Key", required = false) String internalKey,
                                          @RequestBody Employee employee) {
        if (!isInternalRequestAllowed(internalKey)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            authService.syncEmployee(employee);
            return ResponseEntity.ok(Map.of("message", "Employee synced"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/internal/customers/{cifNumber}/status")
    public ResponseEntity<?> syncCustomerStatus(@RequestHeader(value = "X-Internal-Key", required = false) String internalKey,
                                                @PathVariable String cifNumber,
                                                @RequestBody Map<String, String> body) {
        if (!isInternalRequestAllowed(internalKey)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            authService.syncCustomerStatus(cifNumber, body.get("status"));
            return ResponseEntity.ok(Map.of("message", "Customer status synced"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/internal/employees/{employeeId}/status")
    public ResponseEntity<?> syncEmployeeStatus(@RequestHeader(value = "X-Internal-Key", required = false) String internalKey,
                                                @PathVariable String employeeId,
                                                @RequestBody Map<String, String> body) {
        if (!isInternalRequestAllowed(internalKey)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            authService.syncEmployeeStatus(employeeId, body.get("status"));
            return ResponseEntity.ok(Map.of("message", "Employee status synced"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/internal/customers/{cifNumber}/password")
    public ResponseEntity<?> syncCustomerPassword(@RequestHeader(value = "X-Internal-Key", required = false) String internalKey,
                                                  @PathVariable String cifNumber,
                                                  @RequestBody Map<String, Object> body) {
        if (!isInternalRequestAllowed(internalKey)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            String encodedPassword = (String) body.get("encodedPassword");
            boolean firstLogin = Boolean.TRUE.equals(body.get("firstLogin"));
            authService.syncCustomerPassword(cifNumber, encodedPassword, firstLogin);
            return ResponseEntity.ok(Map.of("message", "Customer password synced"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/internal/employees/{employeeId}/password")
    public ResponseEntity<?> syncEmployeePassword(@RequestHeader(value = "X-Internal-Key", required = false) String internalKey,
                                                  @PathVariable String employeeId,
                                                  @RequestBody Map<String, Object> body) {
        if (!isInternalRequestAllowed(internalKey)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            String encodedPassword = (String) body.get("encodedPassword");
            boolean firstLogin = Boolean.TRUE.equals(body.get("firstLogin"));
            authService.syncEmployeePassword(employeeId, encodedPassword, firstLogin);
            return ResponseEntity.ok(Map.of("message", "Employee password synced"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/internal/customers/{cifNumber}")
    public ResponseEntity<?> deleteCustomer(@RequestHeader(value = "X-Internal-Key", required = false) String internalKey,
                                            @PathVariable String cifNumber) {
        if (!isInternalRequestAllowed(internalKey)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            authService.deleteCustomer(cifNumber);
            return ResponseEntity.ok(Map.of("message", "Customer deleted"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/internal/employees/{employeeId}")
    public ResponseEntity<?> deleteEmployee(@RequestHeader(value = "X-Internal-Key", required = false) String internalKey,
                                            @PathVariable String employeeId) {
        if (!isInternalRequestAllowed(internalKey)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            authService.deleteEmployee(employeeId);
            return ResponseEntity.ok(Map.of("message", "Employee deleted"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ========== PASSWORD MANAGEMENT (unchanged) ==========

    @PostMapping("/manager/change-password")
    public ResponseEntity<?> changeManagerPassword(@RequestBody Map<String, String> body) {
        try {
            authService.changeManagerPassword(body.get("username"), body.get("oldPassword"), body.get("newPassword"));
            return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/employee/change-password")
    public ResponseEntity<?> changeEmployeePassword(@RequestBody Map<String, String> body) {
        try {
            authService.changeEmployeePassword(body.get("employeeId"), body.get("oldPassword"),
                    body.get("newPassword"));
            return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/customer/change-password")
    public ResponseEntity<?> changeCustomerPassword(@RequestBody Map<String, String> body) {
        try {
            authService.changeCustomerPassword(body.get("cifNumber"), body.get("oldPassword"), body.get("newPassword"));
            return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/customer/forgot-password")
    public ResponseEntity<?> forgotCustomerPassword(@RequestBody Map<String, String> body) {
        try {
            Map<String, Object> result = authService.forgotCustomerPassword(body.get("cifNumber"), body.get("email"));
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/employee/forgot-password")
    public ResponseEntity<?> forgotEmployeePassword(@RequestBody Map<String, String> body) {
        try {
            Map<String, Object> result = authService.forgotEmployeePassword(body.get("employeeId"), body.get("email"));
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/validate")
    public ResponseEntity<?> validateSession(@RequestBody Map<String, String> body) {
        try {
            Map<String, Object> result = authService.validateSession(body.get("token"));
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }
}
