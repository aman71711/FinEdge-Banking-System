package com.bms.auth.dao;

import com.bms.auth.model.Employee;

public interface EmployeeDao {
    Employee findById(String employeeId);
    void upsertEmployee(Employee employee);
    void updateStatus(String employeeId, String status);
    void delete(String employeeId);
    void updatePassword(String employeeId, String encodedPassword);
    void resetPassword(String employeeId, String encodedPassword);
    void updateLastLogin(String employeeId);
}
