package com.bms.auth.dao;

import com.bms.auth.model.Employee;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class EmployeeDaoImpl implements EmployeeDao {

    private final JdbcTemplate jdbcTemplate;

    public EmployeeDaoImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Employee findById(String employeeId) {
        try {
            return jdbcTemplate.queryForObject(
                "SELECT * FROM employees WHERE employee_id = ?",
                (rs, rowNum) -> {
                    Employee e = new Employee();
                    e.setEmployeeId(rs.getString("employee_id"));
                    e.setName(rs.getString("name"));
                    e.setEmail(rs.getString("email"));
                    e.setPhone(rs.getString("phone"));
                    e.setPassword(rs.getString("password"));
                    e.setDesignation(rs.getString("designation"));
                    e.setStatus(rs.getString("status"));
                    e.setFirstLogin(rs.getBoolean("first_login"));
                    e.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
                    return e;
                },
                employeeId
            );
        } catch (Exception e) {
            return null;
        }
    }

    @Override
    public void upsertEmployee(Employee employee) {
        String sql = "INSERT INTO employees (employee_id, name, email, phone, password, designation, status, first_login) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?) " +
                "ON DUPLICATE KEY UPDATE name = VALUES(name), email = VALUES(email), phone = VALUES(phone), " +
                "password = COALESCE(VALUES(password), password), designation = VALUES(designation), " +
                "status = VALUES(status), first_login = VALUES(first_login)";

        jdbcTemplate.update(sql,
                employee.getEmployeeId(), employee.getName(), employee.getEmail(), employee.getPhone(),
                employee.getPassword(), employee.getDesignation(), employee.getStatus(), employee.isFirstLogin());
    }

    @Override
    public void updateStatus(String employeeId, String status) {
        jdbcTemplate.update("UPDATE employees SET status = ? WHERE employee_id = ?", status, employeeId);
    }

    @Override
    public void delete(String employeeId) {
        jdbcTemplate.update("DELETE FROM employees WHERE employee_id = ?", employeeId);
    }

    @Override
    public void updatePassword(String employeeId, String encodedPassword) {
        jdbcTemplate.update("UPDATE employees SET password = ?, first_login = FALSE WHERE employee_id = ?",
                encodedPassword, employeeId);
    }

    @Override
    public void resetPassword(String employeeId, String encodedPassword) {
        jdbcTemplate.update("UPDATE employees SET password = ?, first_login = TRUE WHERE employee_id = ?",
                encodedPassword, employeeId);
    }

    @Override
    public void updateLastLogin(String employeeId) {
        jdbcTemplate.update("UPDATE employees SET last_login = NOW() WHERE employee_id = ?", employeeId);
    }
}
