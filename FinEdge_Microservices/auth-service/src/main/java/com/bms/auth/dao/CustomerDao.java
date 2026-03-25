package com.bms.auth.dao;

import com.bms.auth.model.Customer;

public interface CustomerDao {
    Customer findByCifNumber(String cifNumber);
    void upsertCustomer(Customer customer);
    void updateStatus(String cifNumber, String status);
    void delete(String cifNumber);
    void updatePassword(String cifNumber, String encodedPassword);
    void resetPassword(String cifNumber, String encodedPassword);
    void updateLastLogin(String cifNumber);
}
