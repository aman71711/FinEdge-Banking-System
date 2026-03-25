package com.bms.user.service;

import com.bms.user.dao.EmployeeDao;
import com.bms.user.integration.AuthServiceClient;
import com.bms.user.model.Employee;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.Map;

@Service
public class EmployeeService {

    private final EmployeeDao employeeDao;
    private final PasswordEncoder passwordEncoder;
    private final AuthServiceClient authServiceClient;

    public EmployeeService(EmployeeDao employeeDao, PasswordEncoder passwordEncoder, AuthServiceClient authServiceClient) {
        this.employeeDao = employeeDao;
        this.passwordEncoder = passwordEncoder;
        this.authServiceClient = authServiceClient;
    }

    public Map<String, String> createEmployee(Employee employee) {
        validateName(employee.getName());
        validateEmail(employee.getEmail());
        validatePhone(employee.getPhone());
        if (employeeDao.findByEmail(employee.getEmail()) != null)
            throw new RuntimeException("Employee with this email already exists");
        if (employeeDao.findByPhone(employee.getPhone()) != null)
            throw new RuntimeException("Employee with this phone number already exists");

        String employeeId = employeeDao.generateEmployeeId();
        String tempPassword = generateTempPassword();
        employee.setEmployeeId(employeeId);
        employee.setPassword(passwordEncoder.encode(tempPassword));
        employee.setStatus("ACTIVE");
        employee.setFirstLogin(true);
        employeeDao.save(employee);
        try {
            authServiceClient.syncEmployee(employee);
        } catch (Exception e) {
            employeeDao.delete(employeeId);
            throw new RuntimeException("Employee creation failed during auth sync. Please try again.");
        }

        return Map.of("employeeId", employeeId, "tempPassword", tempPassword,
                "name", employee.getName(), "designation", employee.getDesignation());
    }

    public List<Employee> getAllEmployees() { return employeeDao.findAll(); }

    public Employee getEmployee(String employeeId) {
        Employee e = employeeDao.findById(employeeId);
        if (e == null) throw new RuntimeException("Employee not found");
        return e;
    }

    @Transactional
    public void updateEmployee(String employeeId, Employee updated) {
        Employee existing = employeeDao.findById(employeeId);
        if (existing == null) throw new RuntimeException("Employee not found");
        validateName(updated.getName());
        validateEmail(updated.getEmail());
        validatePhone(updated.getPhone());
        Employee emailCheck = employeeDao.findByEmail(updated.getEmail());
        if (emailCheck != null && !emailCheck.getEmployeeId().equals(employeeId))
            throw new RuntimeException("Another employee with this email already exists");
        Employee phoneCheck = employeeDao.findByPhone(updated.getPhone());
        if (phoneCheck != null && !phoneCheck.getEmployeeId().equals(employeeId))
            throw new RuntimeException("Another employee with this phone already exists");
        updated.setEmployeeId(employeeId);
        employeeDao.update(updated);
        authServiceClient.syncEmployee(employeeDao.findById(employeeId));
    }

    @Transactional
    public void toggleStatus(String employeeId) {
        Employee e = employeeDao.findById(employeeId);
        if (e == null) throw new RuntimeException("Employee not found");
        String newStatus = "ACTIVE".equals(e.getStatus()) ? "INACTIVE" : "ACTIVE";
        employeeDao.updateStatus(employeeId, newStatus);
        authServiceClient.syncEmployeeStatus(employeeId, newStatus);
    }

    @Transactional
    public Map<String, String> resetPassword(String employeeId) {
        Employee e = employeeDao.findById(employeeId);
        if (e == null) throw new RuntimeException("Employee not found");
        String tempPassword = generateTempPassword();
        String encodedPassword = passwordEncoder.encode(tempPassword);
        employeeDao.updatePassword(employeeId, encodedPassword);
        employeeDao.updateFirstLogin(employeeId, true);
        authServiceClient.syncEmployeePassword(employeeId, encodedPassword, true);
        return Map.of("employeeId", employeeId, "tempPassword", tempPassword);
    }

    @Transactional
    public void deleteEmployee(String employeeId) {
        Employee e = employeeDao.findById(employeeId);
        if (e == null) throw new RuntimeException("Employee not found");
        employeeDao.delete(employeeId);
        authServiceClient.deleteEmployee(employeeId);
    }

    public void updateLastLogin(String employeeId) {
        Employee e = employeeDao.findById(employeeId);
        if (e == null) throw new RuntimeException("Employee not found");
        employeeDao.updateLastLogin(employeeId);
    }

    public Map<String, Object> getStats() { return employeeDao.getStats(); }

    private void validateName(String name) {
        if (name == null || name.trim().isEmpty()) throw new RuntimeException("Name is required");
        if (name.trim().length() < 2 || name.trim().length() > 50) throw new RuntimeException("Name must be 2-50 characters");
        if (!name.trim().matches("^[a-zA-Z]+(\\s[a-zA-Z]+)*$")) throw new RuntimeException("Name must contain only letters and single spaces");
    }
    private void validateEmail(String email) {
        if (email == null || email.trim().isEmpty()) throw new RuntimeException("Email is required");
        if (!email.trim().matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) throw new RuntimeException("Invalid email format");
    }
    private void validatePhone(String phone) {
        if (phone == null || phone.trim().isEmpty()) throw new RuntimeException("Phone number is required");
        if (!phone.trim().matches("^[6-9]\\d{9}$")) throw new RuntimeException("Phone must be a valid 10-digit Indian mobile number starting with 6/7/8/9");
        // Check if any digit appears more than 6 times
        int[] digitCount = new int[10];
        for (char c : phone.trim().toCharArray()) digitCount[c - '0']++;
        for (int count : digitCount) if (count > 6) throw new RuntimeException("Phone number cannot have any digit repeated more than 6 times");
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
}
