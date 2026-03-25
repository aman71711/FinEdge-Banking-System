package com.bms.account.dao;

import com.bms.account.model.Customer;

public interface CustomerDao {
    Customer findByCifNumber(String cifNumber);
    Customer findByAccountNumber(String accountNumber);
    void upsertCustomer(Customer customer);
    void updateStatus(String cifNumber, String status);
    boolean hasTransactions(String accountNumber);
    void archiveCustomer(String cifNumber);
    void delete(String cifNumber);
    void updateBalance(String accountNumber, java.math.BigDecimal newBalance);
}
