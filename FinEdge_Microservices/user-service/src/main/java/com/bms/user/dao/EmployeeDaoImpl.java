package com.bms.user.dao;

import com.bms.user.model.Employee;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.Timestamp;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class EmployeeDaoImpl implements EmployeeDao {

    private final JdbcTemplate jdbcTemplate;

    public EmployeeDaoImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<Employee> rowMapper = (ResultSet rs, int rowNum) -> {
        Employee e = new Employee();
        e.setEmployeeId(rs.getString("employee_id"));
        e.setName(rs.getString("name"));
        e.setEmail(rs.getString("email"));
        e.setPhone(rs.getString("phone"));
        e.setPassword(rs.getString("password"));
        e.setDesignation(rs.getString("designation"));
        e.setStatus(rs.getString("status"));
        e.setFirstLogin(rs.getBoolean("first_login"));
        Timestamp ts = rs.getTimestamp("created_at");
        if (ts != null) e.setCreatedAt(ts.toLocalDateTime());
        Timestamp ll = rs.getTimestamp("last_login");
        if (ll != null) e.setLastLogin(ll.toLocalDateTime());
        return e;
    };

    @Override
    public void save(Employee employee) {
        jdbcTemplate.update("INSERT INTO employees (employee_id, name, email, phone, password, designation, status, first_login) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                employee.getEmployeeId(), employee.getName(), employee.getEmail(),
                employee.getPhone(), employee.getPassword(), employee.getDesignation(), employee.getStatus(), employee.isFirstLogin());
    }

    @Override
    public Employee findById(String employeeId) {
        List<Employee> results = jdbcTemplate.query("SELECT * FROM employees WHERE employee_id = ?", rowMapper, employeeId);
        return results.isEmpty() ? null : results.get(0);
    }

    @Override
    public Employee findByEmail(String email) {
        List<Employee> results = jdbcTemplate.query("SELECT * FROM employees WHERE email = ?", rowMapper, email);
        return results.isEmpty() ? null : results.get(0);
    }

    @Override
    public Employee findByPhone(String phone) {
        List<Employee> results = jdbcTemplate.query("SELECT * FROM employees WHERE phone = ?", rowMapper, phone);
        return results.isEmpty() ? null : results.get(0);
    }

    @Override
    public List<Employee> findAll() {
        return jdbcTemplate.query("SELECT * FROM employees ORDER BY created_at DESC", rowMapper);
    }

    @Override
    public void update(Employee employee) {
        jdbcTemplate.update("UPDATE employees SET name = ?, email = ?, phone = ?, designation = ? WHERE employee_id = ?",
                employee.getName(), employee.getEmail(), employee.getPhone(), employee.getDesignation(), employee.getEmployeeId());
    }

    @Override
    public void updatePassword(String employeeId, String newPassword) {
        jdbcTemplate.update("UPDATE employees SET password = ?, first_login = FALSE WHERE employee_id = ?", newPassword, employeeId);
    }

    @Override
    public void updateStatus(String employeeId, String status) {
        jdbcTemplate.update("UPDATE employees SET status = ? WHERE employee_id = ?", status, employeeId);
    }

    @Override
    public void updateFirstLogin(String employeeId, boolean firstLogin) {
        jdbcTemplate.update("UPDATE employees SET first_login = ? WHERE employee_id = ?", firstLogin, employeeId);
    }

    @Override
    public void updateLastLogin(String employeeId) {
        jdbcTemplate.update("UPDATE employees SET last_login = NOW() WHERE employee_id = ?", employeeId);
    }

    @Override
    public void delete(String employeeId) {
        jdbcTemplate.update("DELETE FROM employees WHERE employee_id = ?", employeeId);
    }

    @Override
    public String generateEmployeeId() {
        Integer maxId = jdbcTemplate.queryForObject("SELECT MAX(CAST(SUBSTRING(employee_id, 4) AS UNSIGNED)) FROM employees", Integer.class);
        int nextId = (maxId != null ? maxId : 10000) + 1;
        return "EMP" + nextId;
    }

    @Override
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalEmployees", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM employees", Integer.class));
        stats.put("activeEmployees", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM employees WHERE status = 'ACTIVE'", Integer.class));
        return stats;
    }
}
