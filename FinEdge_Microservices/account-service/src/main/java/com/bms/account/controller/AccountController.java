package com.bms.account.controller;

import com.bms.account.integration.AuthServiceClient;
import com.bms.account.model.Customer;
import com.bms.account.model.Transaction;
import com.bms.account.service.AccountService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/account")
public class AccountController {

    private final AccountService accountService;
    private final AuthServiceClient authServiceClient;
    private final String internalApiKey;

    public AccountController(AccountService accountService,
                             AuthServiceClient authServiceClient,
                             @Value("${internal.api.key:FinEdgeInternalSyncKey2026!}") String internalApiKey) {
        this.accountService = accountService;
        this.authServiceClient = authServiceClient;
        this.internalApiKey = internalApiKey;
    }

    private boolean isInternalRequestAllowed(String providedKey) {
        return providedKey != null && providedKey.equals(internalApiKey);
    }

    /**
     * Verify OTP from request body before processing a transaction.
     */
    private void verifyOtp(Map<String, Object> body) {
        String otpToken = (String) body.get("otpToken");
        String otp = (String) body.get("otp");
        if (otpToken == null || otp == null) {
            throw new RuntimeException("OTP verification is required for this transaction");
        }
        authServiceClient.verifyTransactionOtp(otpToken, otp);
    }

    @GetMapping("/balance/{cifNumber}")
    public ResponseEntity<?> getBalance(@PathVariable String cifNumber) {
        try {
            return ResponseEntity.ok(accountService.getBalance(cifNumber));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/deposit")
    public ResponseEntity<?> deposit(@RequestBody Map<String, Object> body) {
        try {
            // Verify OTP first
            verifyOtp(body);

            String cifNumber = (String) body.get("cifNumber");
            if (cifNumber == null || body.get("amount") == null)
                return ResponseEntity.badRequest().body(Map.of("error", "Missing required fields"));
            BigDecimal amount = new BigDecimal(body.get("amount").toString());
            String description = (String) body.get("description");
            Map<String, Object> result = accountService.deposit(cifNumber, amount, description);
            return ResponseEntity.ok(result);
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid amount format"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/withdraw")
    public ResponseEntity<?> withdraw(@RequestBody Map<String, Object> body) {
        try {
            // Verify OTP first
            verifyOtp(body);

            String cifNumber = (String) body.get("cifNumber");
            if (cifNumber == null || body.get("amount") == null)
                return ResponseEntity.badRequest().body(Map.of("error", "Missing required fields"));
            BigDecimal amount = new BigDecimal(body.get("amount").toString());
            String description = (String) body.get("description");
            Map<String, Object> result = accountService.withdraw(cifNumber, amount, description);
            return ResponseEntity.ok(result);
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid amount format"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/transfer")
    public ResponseEntity<?> transfer(@RequestBody Map<String, Object> body) {
        try {
            // Verify OTP first
            verifyOtp(body);

            String cifNumber = (String) body.get("cifNumber");
            String targetAccount = (String) body.get("targetAccount");
            if (cifNumber == null || targetAccount == null || body.get("amount") == null)
                return ResponseEntity.badRequest().body(Map.of("error", "Missing required fields"));
            BigDecimal amount = new BigDecimal(body.get("amount").toString());
            String description = (String) body.get("description");
            Map<String, Object> result = accountService.transfer(cifNumber, targetAccount, amount, description);
            return ResponseEntity.ok(result);
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid amount format"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/transactions/{cifNumber}")
    public ResponseEntity<?> getTransactions(@PathVariable String cifNumber) {
        try {
            List<Transaction> transactions = accountService.getTransactions(cifNumber);
            return ResponseEntity.ok(transactions);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<Transaction>> getAllTransactions() {
        return ResponseEntity.ok(accountService.getAllTransactions());
    }

    @PostMapping("/internal/customers/sync")
    public ResponseEntity<?> syncCustomer(@RequestHeader(value = "X-Internal-Key", required = false) String internalKey,
                                          @RequestBody Customer customer) {
        if (!isInternalRequestAllowed(internalKey)) {
            return ResponseEntity.status(403).body(Map.of("error", "Forbidden"));
        }
        try {
            accountService.syncCustomer(customer);
            return ResponseEntity.ok(Map.of("message", "Customer synced"));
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
            accountService.syncCustomerStatus(cifNumber, body.get("status"));
            return ResponseEntity.ok(Map.of("message", "Customer status synced"));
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
            accountService.deleteCustomer(cifNumber);
            return ResponseEntity.ok(Map.of("message", "Customer deleted"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
