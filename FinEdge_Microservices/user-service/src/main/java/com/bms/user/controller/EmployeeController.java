package com.bms.user.controller;

import com.bms.user.model.Employee;
import com.bms.user.service.EmployeeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {

    private final EmployeeService employeeService;
    private final String internalApiKey;

    public EmployeeController(EmployeeService employeeService,
                              @Value("${internal.api.key:FinEdgeInternalSyncKey2026!}") String internalApiKey) {
        this.employeeService = employeeService;
        this.internalApiKey = internalApiKey;
    }

    private boolean isInternalRequestAllowed(String providedKey) {
        return providedKey != null && providedKey.equals(internalApiKey);
    }

    @PostMapping
    public ResponseEntity<?> createEmployee(@RequestBody Employee employee) {
        try {
            Map<String, String> result = employeeService.createEmployee(employee);
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<Employee>> getAllEmployees() {
        return ResponseEntity.ok(employeeService.getAllEmployees());
    }

    @GetMapping("/{employeeId}")
    public ResponseEntity<?> getEmployee(@PathVariable String employeeId) {
        try {
            return ResponseEntity.ok(employeeService.getEmployee(employeeId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{employeeId}")
    public ResponseEntity<?> updateEmployee(@PathVariable String employeeId, @RequestBody Employee employee) {
        try {
            employeeService.updateEmployee(employeeId, employee);
            return ResponseEntity.ok(Map.of("message", "Employee updated successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{employeeId}/status")
    public ResponseEntity<?> toggleStatus(@PathVariable String employeeId) {
        try {
            employeeService.toggleStatus(employeeId);
            return ResponseEntity.ok(Map.of("message", "Status updated successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{employeeId}/reset-password")
    public ResponseEntity<?> resetPassword(@PathVariable String employeeId) {
        try {
            return ResponseEntity.ok(employeeService.resetPassword(employeeId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{employeeId}")
    public ResponseEntity<?> deleteEmployee(@PathVariable String employeeId) {
        try {
            employeeService.deleteEmployee(employeeId);
            return ResponseEntity.ok(Map.of("message", "Employee deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/internal/{employeeId}/last-login")
    public ResponseEntity<?> syncLastLogin(@RequestHeader(value = "X-Internal-Key", required = false) String internalKey,
                                           @PathVariable String employeeId) {
        if (!isInternalRequestAllowed(internalKey)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            employeeService.updateLastLogin(employeeId);
            return ResponseEntity.ok(Map.of("message", "Last login synced"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        return ResponseEntity.ok(employeeService.getStats());
    }
}
