package com.bms.user.service;

import com.bms.user.dao.CustomerDao;
import com.bms.user.integration.AccountServiceClient;
import com.bms.user.integration.AuthServiceClient;
import com.bms.user.model.Customer;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.Map;

@Service
public class CustomerService {

    private static final BigDecimal MAX_ALLOWED_BALANCE = new BigDecimal("9999999999999.99");

    private final CustomerDao customerDao;
    private final PasswordEncoder passwordEncoder;
    private final AuthServiceClient authServiceClient;
    private final AccountServiceClient accountServiceClient;

    public CustomerService(CustomerDao customerDao, PasswordEncoder passwordEncoder,
                           AuthServiceClient authServiceClient, AccountServiceClient accountServiceClient) {
        this.customerDao = customerDao;
        this.passwordEncoder = passwordEncoder;
        this.authServiceClient = authServiceClient;
        this.accountServiceClient = accountServiceClient;
    }

    public Map<String, String> createCustomer(Customer customer, String createdBy) {
        validateCustomer(customer);

        if (customerDao.findByAadhaar(customer.getAadhaarNumber()) != null)
            throw new RuntimeException("Customer with this Aadhaar number already exists");
        if (customerDao.findByPan(customer.getPanNumber()) != null)
            throw new RuntimeException("Customer with this PAN number already exists");
        if (customerDao.findByEmail(customer.getEmail()) != null)
            throw new RuntimeException("Customer with this email already exists");
        if (customerDao.findByPhone(customer.getPhone()) != null)
            throw new RuntimeException("Customer with this phone number already exists");

        int age = Period.between(customer.getDob(), LocalDate.now()).getYears();
        customer.setAge(age);

        if (age < 10) throw new RuntimeException("Minimum age for account opening is 10 years");
        if (age < 18) {
            customer.setIsMinor(true);
            customer.setAccountType("Savings");
            if (customer.getGuardianName() == null || customer.getGuardianName().trim().isEmpty())
                throw new RuntimeException("Guardian name is required for customers under 18");
            validateName(customer.getGuardianName(), "Guardian name");
            if (customer.getGuardianName().trim().equalsIgnoreCase(customer.getCustomerName().trim()))
                throw new RuntimeException("Guardian name cannot be the same as customer name");
        } else {
            customer.setIsMinor(false);
        }

        String cifNumber = customerDao.generateCifNumber();
        String accountNumber = customerDao.generateAccountNumber();
        String tempPassword = generateTempPassword();

        customer.setCifNumber(cifNumber);
        customer.setAccountNumber(accountNumber);
        customer.setPassword(passwordEncoder.encode(tempPassword));
        customer.setStatus("ACTIVE");
        customer.setFirstLogin(true);
        customer.setCreatedBy(createdBy);

        customerDao.save(customer);
        try {
            authServiceClient.syncCustomer(customer);
        } catch (ResourceAccessException e) {
            customerDao.delete(cifNumber);
            throw new RuntimeException("Auth service is not reachable. Please ensure all services are running.");
        } catch (HttpClientErrorException | HttpServerErrorException e) {
            customerDao.delete(cifNumber);
            String detail = extractErrorMessage(e.getResponseBodyAsString());
            throw new RuntimeException("Auth sync failed: " + detail);
        } catch (Exception e) {
            customerDao.delete(cifNumber);
            throw new RuntimeException("Customer creation failed during auth sync: " + e.getMessage());
        }
        try {
            accountServiceClient.syncCustomer(customer);
        } catch (ResourceAccessException e) {
            customerDao.delete(cifNumber);
            try { authServiceClient.deleteCustomer(cifNumber); } catch (Exception ignored) { }
            throw new RuntimeException("Account service is not reachable. Please ensure all services are running.");
        } catch (HttpClientErrorException | HttpServerErrorException e) {
            customerDao.delete(cifNumber);
            try { authServiceClient.deleteCustomer(cifNumber); } catch (Exception ignored) { }
            String detail = extractErrorMessage(e.getResponseBodyAsString());
            throw new RuntimeException("Account sync failed: " + detail);
        } catch (Exception e) {
            customerDao.delete(cifNumber);
            try {
                authServiceClient.deleteCustomer(cifNumber);
            } catch (Exception ignored) {
            }
            throw new RuntimeException("Customer creation failed during account sync: " + e.getMessage());
        }

        return Map.of("cifNumber", cifNumber, "accountNumber", accountNumber,
                "tempPassword", tempPassword, "customerName", customer.getCustomerName());
    }

    public List<Customer> getAllCustomers() { return customerDao.findAll(); }

    public Customer getCustomer(String cifNumber) {
        Customer c = customerDao.findByCifNumber(cifNumber);
        if (c == null) throw new RuntimeException("Customer not found");
        return c;
    }

    public Customer getCustomerByAccount(String accountNumber) {
        Customer c = customerDao.findByAccountNumber(accountNumber);
        if (c == null) throw new RuntimeException("Customer not found");
        return c;
    }

    public List<Customer> searchCustomers(String query) { return customerDao.search(query); }
    public List<Customer> getCustomersByEmployee(String employeeId) { return customerDao.findByCreatedBy(employeeId); }

    @Transactional
    public void updateCustomer(String cifNumber, Customer updated) {
        Customer existing = customerDao.findByCifNumber(cifNumber);
        if (existing == null) throw new RuntimeException("Customer not found");
        validateName(updated.getCustomerName(), "Customer name");
        validateEmail(updated.getEmail());
        validatePhone(updated.getPhone());
        Customer emailCheck = customerDao.findByEmail(updated.getEmail());
        if (emailCheck != null && !emailCheck.getCifNumber().equals(cifNumber))
            throw new RuntimeException("Another customer with this email already exists");
        Customer phoneCheck = customerDao.findByPhone(updated.getPhone());
        if (phoneCheck != null && !phoneCheck.getCifNumber().equals(cifNumber))
            throw new RuntimeException("Another customer with this phone already exists");

        // Recalculate age and is_minor from DOB
        if (updated.getDob() != null) {
            int age = Period.between(updated.getDob(), LocalDate.now()).getYears();
            updated.setAge(age);
            updated.setIsMinor(age < 18);
            // Clear guardian if no longer a minor
            if (!updated.getIsMinor()) {
                updated.setGuardianName(null);
            } else if (updated.getGuardianName() != null && !updated.getGuardianName().trim().isEmpty()) {
                // Validate guardian name is not same as customer name for minors
                if (updated.getGuardianName().trim().equalsIgnoreCase(updated.getCustomerName().trim()))
                    throw new RuntimeException("Guardian name cannot be the same as customer name");
            }
        }

        updated.setCifNumber(cifNumber);
        customerDao.update(updated);
        Customer latest = customerDao.findByCifNumber(cifNumber);
        authServiceClient.syncCustomer(latest);
        accountServiceClient.syncCustomer(latest);
    }


    @Transactional
    public void updateCustomerProfile(String cifNumber, Customer updated) {
        Customer existing = customerDao.findByCifNumber(cifNumber);
        if (existing == null) throw new RuntimeException("Customer not found");
        if (existing.getIsMinor()) throw new RuntimeException("Minor accounts can only be updated by bank staff");
        validateName(updated.getCustomerName(), "Customer name");
        validateEmail(updated.getEmail());
        validatePhone(updated.getPhone());
        Customer emailCheck = customerDao.findByEmail(updated.getEmail());
        if (emailCheck != null && !emailCheck.getCifNumber().equals(cifNumber))
            throw new RuntimeException("Another customer with this email already exists");
        Customer phoneCheck = customerDao.findByPhone(updated.getPhone());
        if (phoneCheck != null && !phoneCheck.getCifNumber().equals(cifNumber))
            throw new RuntimeException("Another customer with this phone already exists");
        updated.setCifNumber(cifNumber);
        customerDao.update(updated);
        Customer latest = customerDao.findByCifNumber(cifNumber);
        authServiceClient.syncCustomer(latest);
        accountServiceClient.syncCustomer(latest);
    }

    @Transactional
    public void toggleStatus(String cifNumber) {
        Customer c = customerDao.findByCifNumber(cifNumber);
        if (c == null) throw new RuntimeException("Customer not found");
        if ("CLOSED".equals(c.getStatus())) {
            throw new RuntimeException("Closed accounts cannot be reactivated. Open a new account instead.");
        }
        String newStatus = "ACTIVE".equals(c.getStatus()) ? "INACTIVE" : "ACTIVE";
        customerDao.updateStatus(cifNumber, newStatus);
        authServiceClient.syncCustomerStatus(cifNumber, newStatus);
        accountServiceClient.syncCustomerStatus(cifNumber, newStatus);
    }

    public void deactivateCustomer(String cifNumber) {
        Customer c = customerDao.findByCifNumber(cifNumber);
        if (c == null) throw new RuntimeException("Customer not found");
        if ("CLOSED".equals(c.getStatus())) {
            throw new RuntimeException("Account is already closed and cannot be changed.");
        }
        if ("INACTIVE".equals(c.getStatus())) return;
        customerDao.updateStatus(cifNumber, "INACTIVE");
        authServiceClient.syncCustomerStatus(cifNumber, "INACTIVE");
        accountServiceClient.syncCustomerStatus(cifNumber, "INACTIVE");
    }

    public void syncBalance(String cifNumber, BigDecimal balance) {
        Customer c = customerDao.findByCifNumber(cifNumber);
        if (c == null) throw new RuntimeException("Customer not found");
        if (balance == null || balance.compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("Invalid balance");
        }
        customerDao.updateBalance(c.getAccountNumber(), balance);
    }

    public void updateLastLogin(String cifNumber) {
        Customer c = customerDao.findByCifNumber(cifNumber);
        if (c == null) throw new RuntimeException("Customer not found");
        customerDao.updateLastLogin(cifNumber);
    }

    @Transactional
    public Map<String, String> resetPassword(String cifNumber) {
        Customer c = customerDao.findByCifNumber(cifNumber);
        if (c == null) throw new RuntimeException("Customer not found");
        String tempPassword = generateTempPassword();
        String encodedPassword = passwordEncoder.encode(tempPassword);
        customerDao.updatePassword(cifNumber, encodedPassword);
        customerDao.updateFirstLogin(cifNumber, true);
        authServiceClient.syncCustomerPassword(cifNumber, encodedPassword, true);
        return Map.of("cifNumber", cifNumber, "tempPassword", tempPassword);
    }

    @Transactional
    public void deleteCustomer(String cifNumber) {
        Customer c = customerDao.findByCifNumber(cifNumber);
        if (c == null) throw new RuntimeException("Customer not found");

        // Bank-like close/archive flow: keep auditable records but disable account usage.
        String archivedEmail = "archived." + cifNumber + "@archive.local";
        String archivedPhone = buildArchivePhone(cifNumber);
        String archivedPassword = passwordEncoder.encode("ARCHIVED-" + cifNumber);

        c.setCustomerName("Archived Customer " + cifNumber);
        c.setEmail(archivedEmail);
        c.setPhone(archivedPhone);
        c.setCity("N/A");
        c.setAddress("Archived record");
        c.setMaritalStatus("N/A");
        c.setGuardianName(null);
        c.setStatus("CLOSED");
        c.setFirstLogin(false);
        c.setPassword(archivedPassword);

        customerDao.update(c);
        customerDao.updateStatus(cifNumber, "CLOSED");
        customerDao.updatePassword(cifNumber, archivedPassword);
        customerDao.updateFirstLogin(cifNumber, false);

        authServiceClient.syncCustomer(c);
        authServiceClient.syncCustomerStatus(cifNumber, "CLOSED");
        accountServiceClient.syncCustomer(c);
        accountServiceClient.syncCustomerStatus(cifNumber, "CLOSED");
    }

    public Map<String, Object> getStats() { return customerDao.getStats(); }
    public Map<String, Object> getStatsByEmployee(String employeeId) { return customerDao.getStatsByEmployee(employeeId); }

    private void validateCustomer(Customer c) {
        validateName(c.getCustomerName(), "Customer name");
        validateEmail(c.getEmail());
        validatePhone(c.getPhone());
        validateDob(c.getDob());
        validateAadhaar(c.getAadhaarNumber());
        validatePan(c.getPanNumber());
        validateIfsc(c.getIfscCode());
        validateAddress(c.getAddress());
        if (c.getGender() == null || c.getGender().trim().isEmpty()) throw new RuntimeException("Gender is required");
        if (c.getCity() == null || c.getCity().trim().isEmpty()) throw new RuntimeException("City is required");
        if (!c.getCity().trim().matches("^[a-zA-Z]+(\\s[a-zA-Z]+)*$") || c.getCity().trim().length() > 50)
            throw new RuntimeException("City must contain only letters and spaces (max 50 characters)");
        if (c.getAccountType() == null || c.getAccountType().trim().isEmpty()) throw new RuntimeException("Account type is required");
        if (c.getMaritalStatus() == null || c.getMaritalStatus().trim().isEmpty()) throw new RuntimeException("Marital status is required");
        if (c.getBalance() == null || c.getBalance().compareTo(BigDecimal.ZERO) < 0)
            throw new RuntimeException("Balance cannot be negative");
        if (c.getBalance().scale() > 2)
            throw new RuntimeException("Balance can have at most 2 decimal places");
        if (c.getBalance().compareTo(MAX_ALLOWED_BALANCE) > 0)
            throw new RuntimeException("Balance is too large. Maximum allowed is 9999999999999.99");
        if ("Savings".equals(c.getAccountType()) && c.getBalance().compareTo(new BigDecimal("1000")) < 0)
            throw new RuntimeException("Minimum initial balance for Savings account is ₹1,000");
        if ("Current".equals(c.getAccountType()) && c.getBalance().compareTo(new BigDecimal("5000")) < 0)
            throw new RuntimeException("Minimum initial balance for Current account is ₹5,000");
    }

    private void validateName(String name, String fieldName) {
        if (name == null || name.trim().isEmpty()) throw new RuntimeException(fieldName + " is required");
        if (name.trim().length() < 2 || name.trim().length() > 50) throw new RuntimeException(fieldName + " must be 2-50 characters");
        if (!name.trim().matches("^[a-zA-Z]+(\\s[a-zA-Z]+)*$")) throw new RuntimeException(fieldName + " must contain only letters and single spaces");
    }
    private void validateEmail(String email) {
        if (email == null || email.trim().isEmpty()) throw new RuntimeException("Email is required");
        if (!email.trim().matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) throw new RuntimeException("Invalid email format");
    }
    private void validatePhone(String phone) {
        if (phone == null || phone.trim().isEmpty()) throw new RuntimeException("Phone number is required");
        if (!phone.trim().matches("^[6-9]\\d{9}$")) throw new RuntimeException("Phone must be 10 digits starting with 6/7/8/9");
        // Check if any digit appears more than 6 times
        int[] digitCount = new int[10];
        for (char c : phone.trim().toCharArray()) digitCount[c - '0']++;
        for (int count : digitCount) if (count > 6) throw new RuntimeException("Phone number cannot have any digit repeated more than 6 times");
    }
    private void validateDob(LocalDate dob) {
        if (dob == null) throw new RuntimeException("Date of birth is required");
        if (dob.isAfter(LocalDate.now())) throw new RuntimeException("Date of birth cannot be in the future");
        if (Period.between(dob, LocalDate.now()).getYears() > 100) throw new RuntimeException("Invalid date of birth");
    }
    private void validateAadhaar(String a) {
        if (a == null || a.trim().isEmpty()) throw new RuntimeException("Aadhaar number is required");
        if (!a.matches("^[2-9]\\d{11}$")) throw new RuntimeException("Aadhaar must be 12 digits and cannot start with 0 or 1");
    }
    private void validatePan(String p) {
        if (p == null || p.trim().isEmpty()) throw new RuntimeException("PAN number is required");
        if (!p.matches("^[A-Z]{5}[0-9]{4}[A-Z]$")) throw new RuntimeException("Invalid PAN format (e.g., ABCDE1234F)");
    }
    private void validateIfsc(String i) {
        if (i == null || i.trim().isEmpty()) throw new RuntimeException("IFSC code is required");
        if (!i.matches("^[A-Z]{4}0[A-Z0-9]{6}$")) throw new RuntimeException("Invalid IFSC format (e.g., SBIN0001234)");
    }
    private void validateAddress(String a) {
        if (a == null || a.trim().isEmpty()) throw new RuntimeException("Address is required");
        if (a.trim().length() < 10 || a.trim().length() > 200) throw new RuntimeException("Address must be 10-200 characters");
        if (a.matches(".*[<>{}\\[\\]|\\\\^~`].*")) throw new RuntimeException("Address contains invalid characters");
    }
    private String generateTempPassword() {
        String upper = "ABCDEFGHJKLMNPQRSTUVWXYZ"; String lower = "abcdefghjkmnpqrstuvwxyz";
        String digits = "23456789"; String special = "@#$!";
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder();
        sb.append(upper.charAt(random.nextInt(upper.length())));
        sb.append(lower.charAt(random.nextInt(lower.length())));
        sb.append(digits.charAt(random.nextInt(digits.length())));
        sb.append(special.charAt(random.nextInt(special.length())));
        String all = upper + lower + digits;
        for (int j = 0; j < 4; j++) sb.append(all.charAt(random.nextInt(all.length())));
        char[] arr = sb.toString().toCharArray();
        for (int j = arr.length - 1; j > 0; j--) { int k = random.nextInt(j + 1); char t = arr[j]; arr[j] = arr[k]; arr[k] = t; }
        return new String(arr);
    }

    private String buildArchivePhone(String cifNumber) {
        long hash = Math.abs((long) cifNumber.hashCode());
        return "9" + String.format("%09d", hash % 1_000_000_000L);
    }

    private String extractErrorMessage(String responseBody) {
        if (responseBody == null || responseBody.isBlank()) return "Unknown error";
        // Try to extract "error" field from JSON like {"error":"some message"}
        int idx = responseBody.indexOf("\"error\"");
        if (idx >= 0) {
            int colonIdx = responseBody.indexOf(':', idx);
            if (colonIdx >= 0) {
                int startQuote = responseBody.indexOf('"', colonIdx + 1);
                int endQuote = responseBody.indexOf('"', startQuote + 1);
                if (startQuote >= 0 && endQuote > startQuote) {
                    return responseBody.substring(startQuote + 1, endQuote);
                }
            }
        }
        return responseBody.length() > 200 ? responseBody.substring(0, 200) : responseBody;
    }
}
