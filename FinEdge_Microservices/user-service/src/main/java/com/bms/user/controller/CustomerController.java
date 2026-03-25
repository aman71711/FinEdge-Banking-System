package com.bms.user.controller;

import com.bms.user.model.Customer;
import com.bms.user.service.CustomerService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;
    private final String internalApiKey;

    public CustomerController(CustomerService customerService,
                              @Value("${internal.api.key:FinEdgeInternalSyncKey2026!}") String internalApiKey) {
        this.customerService = customerService;
        this.internalApiKey = internalApiKey;
    }

    private boolean isInternalRequestAllowed(String providedKey) {
        return providedKey != null && providedKey.equals(internalApiKey);
    }

    private boolean hasRole(Authentication authentication, String role) {
        return authentication != null
                && authentication.getAuthorities().stream().anyMatch(a -> role.equals(a.getAuthority()));
    }

    @PostMapping
    public ResponseEntity<?> createCustomer(@RequestBody Customer customer, @RequestParam String createdBy) {
        try {
            Map<String, String> result = customerService.createCustomer(customer, createdBy);
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<Customer>> getAllCustomers() {
        return ResponseEntity.ok(customerService.getAllCustomers());
    }

    @GetMapping("/{cifNumber}")
    public ResponseEntity<?> getCustomer(@PathVariable String cifNumber) {
        try {
            return ResponseEntity.ok(customerService.getCustomer(cifNumber));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{cifNumber}/profile")
    public ResponseEntity<?> getCustomerProfile(@PathVariable String cifNumber, Authentication authentication) {
        if (authentication != null
                && authentication.getAuthorities().stream().anyMatch(a -> "ROLE_CUSTOMER".equals(a.getAuthority()))
                && !cifNumber.equals(authentication.getName())) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            return ResponseEntity.ok(customerService.getCustomer(cifNumber));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/account/{accountNumber}")
    public ResponseEntity<?> getCustomerByAccount(@PathVariable String accountNumber) {
        try {
            return ResponseEntity.ok(customerService.getCustomerByAccount(accountNumber));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<Customer>> searchCustomers(@RequestParam String query) {
        return ResponseEntity.ok(customerService.searchCustomers(query));
    }

    @GetMapping("/by-employee/{employeeId}")
    public ResponseEntity<List<Customer>> getCustomersByEmployee(@PathVariable String employeeId) {
        return ResponseEntity.ok(customerService.getCustomersByEmployee(employeeId));
    }

    @PutMapping("/{cifNumber}")
    public ResponseEntity<?> updateCustomer(@PathVariable String cifNumber, @RequestBody Customer customer) {
        try {
            customerService.updateCustomer(cifNumber, customer);
            return ResponseEntity.ok(Map.of("message", "Customer updated successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{cifNumber}/profile")
    public ResponseEntity<?> updateCustomerProfile(@PathVariable String cifNumber, @RequestBody Customer customer,
                                                   Authentication authentication) {
        if (authentication != null
                && authentication.getAuthorities().stream().anyMatch(a -> "ROLE_CUSTOMER".equals(a.getAuthority()))
                && !cifNumber.equals(authentication.getName())) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            customerService.updateCustomerProfile(cifNumber, customer);
            return ResponseEntity.ok(Map.of("message", "Profile updated successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{cifNumber}/status")
    public ResponseEntity<?> toggleStatus(@PathVariable String cifNumber, Authentication authentication) {
        if (!hasRole(authentication, "ROLE_MANAGER") && !hasRole(authentication, "ROLE_EMPLOYEE")) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            customerService.toggleStatus(cifNumber);
            return ResponseEntity.ok(Map.of("message", "Status updated successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{cifNumber}/reset-password")
    public ResponseEntity<?> resetPassword(@PathVariable String cifNumber, Authentication authentication) {
        if (!hasRole(authentication, "ROLE_MANAGER")) {
            return ResponseEntity.status(403).body(Map.of("error", "Only manager can reset customer passwords"));
        }
        try {
            return ResponseEntity.ok(customerService.resetPassword(cifNumber));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{cifNumber}")
    public ResponseEntity<?> deleteCustomer(@PathVariable String cifNumber, Authentication authentication) {
        if (!hasRole(authentication, "ROLE_MANAGER")) {
            return ResponseEntity.status(403).body(Map.of("error", "Only manager can delete customers"));
        }
        try {
            customerService.deleteCustomer(cifNumber);
            return ResponseEntity.ok(Map.of("message", "Customer archived successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/internal/{cifNumber}/balance")
    public ResponseEntity<?> syncBalance(@RequestHeader(value = "X-Internal-Key", required = false) String internalKey,
                                         @PathVariable String cifNumber,
                                         @RequestBody Map<String, Object> body) {
        if (!isInternalRequestAllowed(internalKey)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            if (body.get("balance") == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Missing balance"));
            }
            BigDecimal balance = new BigDecimal(body.get("balance").toString());
            customerService.syncBalance(cifNumber, balance);
            return ResponseEntity.ok(Map.of("message", "Balance synced"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/internal/{cifNumber}/last-login")
    public ResponseEntity<?> syncLastLogin(@RequestHeader(value = "X-Internal-Key", required = false) String internalKey,
                                           @PathVariable String cifNumber) {
        if (!isInternalRequestAllowed(internalKey)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            customerService.updateLastLogin(cifNumber);
            return ResponseEntity.ok(Map.of("message", "Last login synced"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        return ResponseEntity.ok(customerService.getStats());
    }

    @GetMapping("/stats/{employeeId}")
    public ResponseEntity<?> getStatsByEmployee(@PathVariable String employeeId) {
        return ResponseEntity.ok(customerService.getStatsByEmployee(employeeId));
    }
}
