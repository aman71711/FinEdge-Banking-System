package com.bms.user.dao;

import com.bms.user.model.Customer;
import java.util.List;
import java.util.Map;

public interface CustomerDao {
    void save(Customer customer);
    Customer findByCifNumber(String cifNumber);
    Customer findByAccountNumber(String accountNumber);
    Customer findByAadhaar(String aadhaarNumber);
    Customer findByPan(String panNumber);
    Customer findByEmail(String email);
    Customer findByPhone(String phone);
    List<Customer> findAll();
    List<Customer> search(String query);
    List<Customer> findByCreatedBy(String createdBy);
    void update(Customer customer);
    void updatePassword(String cifNumber, String newPassword);
    void updateStatus(String cifNumber, String status);
    void updateFirstLogin(String cifNumber, boolean firstLogin);
    void updateLastLogin(String cifNumber);
    void updateBalance(String accountNumber, java.math.BigDecimal newBalance);
    void delete(String cifNumber);
    String generateCifNumber();
    String generateAccountNumber();
    Map<String, Object> getStats();
    Map<String, Object> getStatsByEmployee(String employeeId);
}
