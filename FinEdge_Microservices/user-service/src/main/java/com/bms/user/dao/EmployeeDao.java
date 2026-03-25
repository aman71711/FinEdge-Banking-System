package com.bms.user.dao;

import com.bms.user.model.Employee;
import java.util.List;
import java.util.Map;

public interface EmployeeDao {
    void save(Employee employee);
    Employee findById(String employeeId);
    Employee findByEmail(String email);
    Employee findByPhone(String phone);
    List<Employee> findAll();
    void update(Employee employee);
    void updatePassword(String employeeId, String newPassword);
    void updateStatus(String employeeId, String status);
    void updateFirstLogin(String employeeId, boolean firstLogin);
    void updateLastLogin(String employeeId);
    void delete(String employeeId);
    String generateEmployeeId();
    Map<String, Object> getStats();
}
