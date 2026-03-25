package com.bms.user.dao;

import com.bms.user.model.Customer;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class CustomerDaoImpl implements CustomerDao {

    private final JdbcTemplate jdbcTemplate;

    public CustomerDaoImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<Customer> rowMapper = (ResultSet rs, int rowNum) -> {
        Customer c = new Customer();
        c.setCifNumber(rs.getString("cif_number"));
        c.setAccountNumber(rs.getString("account_number"));
        c.setCustomerName(rs.getString("customer_name"));
        c.setEmail(rs.getString("email"));
        c.setPassword(rs.getString("password"));
        c.setPhone(rs.getString("phone"));
        java.sql.Date dobDate = rs.getDate("dob");
        if (dobDate != null) c.setDob(dobDate.toLocalDate());
        c.setAge(rs.getInt("age"));
        c.setGender(rs.getString("gender"));
        c.setCity(rs.getString("city"));
        c.setAccountType(rs.getString("account_type"));
        c.setBalance(rs.getBigDecimal("balance"));
        c.setAadhaarNumber(rs.getString("aadhaar_number"));
        c.setPanNumber(rs.getString("pan_number"));
        c.setIfscCode(rs.getString("ifsc_code"));
        c.setAddress(rs.getString("address"));
        c.setMaritalStatus(rs.getString("marital_status"));
        c.setGuardianName(rs.getString("guardian_name"));
        c.setIsMinor(rs.getBoolean("is_minor"));
        c.setStatus(rs.getString("status"));
        c.setFirstLogin(rs.getBoolean("first_login"));
        c.setCreatedBy(rs.getString("created_by"));
        Timestamp ts = rs.getTimestamp("created_at");
        if (ts != null) c.setCreatedAt(ts.toLocalDateTime());
        Timestamp ll = rs.getTimestamp("last_login");
        if (ll != null) c.setLastLogin(ll.toLocalDateTime());
        return c;
    };

    @Override
    public void save(Customer customer) {
        String sql = "INSERT INTO customers (cif_number, account_number, customer_name, email, password, phone, dob, age, gender, city, account_type, balance, aadhaar_number, pan_number, ifsc_code, address, marital_status, guardian_name, is_minor, status, first_login, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        jdbcTemplate.update(sql,
                customer.getCifNumber(), customer.getAccountNumber(), customer.getCustomerName(),
                customer.getEmail(), customer.getPassword(), customer.getPhone(),
                customer.getDob(), customer.getAge(), customer.getGender(),
                customer.getCity(), customer.getAccountType(), customer.getBalance(),
                customer.getAadhaarNumber(), customer.getPanNumber(), customer.getIfscCode(),
                customer.getAddress(), customer.getMaritalStatus(), customer.getGuardianName(),
                customer.getIsMinor(), customer.getStatus(), customer.isFirstLogin(),
                customer.getCreatedBy());
    }

    @Override
    public Customer findByCifNumber(String cifNumber) {
        List<Customer> results = jdbcTemplate.query("SELECT * FROM customers WHERE cif_number = ?", rowMapper, cifNumber);
        return results.isEmpty() ? null : results.get(0);
    }

    @Override
    public Customer findByAccountNumber(String accountNumber) {
        List<Customer> results = jdbcTemplate.query("SELECT * FROM customers WHERE account_number = ?", rowMapper, accountNumber);
        return results.isEmpty() ? null : results.get(0);
    }

    @Override
    public Customer findByAadhaar(String aadhaarNumber) {
        List<Customer> results = jdbcTemplate.query("SELECT * FROM customers WHERE aadhaar_number = ?", rowMapper, aadhaarNumber);
        return results.isEmpty() ? null : results.get(0);
    }

    @Override
    public Customer findByPan(String panNumber) {
        List<Customer> results = jdbcTemplate.query("SELECT * FROM customers WHERE pan_number = ?", rowMapper, panNumber);
        return results.isEmpty() ? null : results.get(0);
    }

    @Override
    public Customer findByEmail(String email) {
        List<Customer> results = jdbcTemplate.query("SELECT * FROM customers WHERE email = ?", rowMapper, email);
        return results.isEmpty() ? null : results.get(0);
    }

    @Override
    public Customer findByPhone(String phone) {
        List<Customer> results = jdbcTemplate.query("SELECT * FROM customers WHERE phone = ?", rowMapper, phone);
        return results.isEmpty() ? null : results.get(0);
    }

    @Override
    public List<Customer> findAll() {
        return jdbcTemplate.query("SELECT * FROM customers ORDER BY created_at DESC", rowMapper);
    }

    @Override
    public List<Customer> search(String query) {
        String q = "%" + query + "%";
        return jdbcTemplate.query("SELECT * FROM customers WHERE cif_number LIKE ? OR account_number LIKE ? OR customer_name LIKE ? OR phone LIKE ? ORDER BY created_at DESC", rowMapper, q, q, q, q);
    }

    @Override
    public List<Customer> findByCreatedBy(String createdBy) {
        return jdbcTemplate.query("SELECT * FROM customers WHERE created_by = ? ORDER BY created_at DESC", rowMapper, createdBy);
    }

    @Override
    public void update(Customer customer) {
        jdbcTemplate.update("UPDATE customers SET customer_name = ?, email = ?, phone = ?, gender = ?, city = ?, address = ?, marital_status = ?, dob = ?, age = ?, guardian_name = ?, is_minor = ?, account_type = ? WHERE cif_number = ?",
                customer.getCustomerName(), customer.getEmail(), customer.getPhone(),
                customer.getGender(), customer.getCity(), customer.getAddress(),
                customer.getMaritalStatus(), customer.getDob(), customer.getAge(),
                customer.getGuardianName(), customer.getIsMinor(), customer.getAccountType(), customer.getCifNumber());
    }

    @Override
    public void updatePassword(String cifNumber, String newPassword) {
        jdbcTemplate.update("UPDATE customers SET password = ?, first_login = FALSE WHERE cif_number = ?", newPassword, cifNumber);
    }

    @Override
    public void updateStatus(String cifNumber, String status) {
        jdbcTemplate.update("UPDATE customers SET status = ? WHERE cif_number = ?", status, cifNumber);
    }

    @Override
    public void updateFirstLogin(String cifNumber, boolean firstLogin) {
        jdbcTemplate.update("UPDATE customers SET first_login = ? WHERE cif_number = ?", firstLogin, cifNumber);
    }

    @Override
    public void updateLastLogin(String cifNumber) {
        jdbcTemplate.update("UPDATE customers SET last_login = NOW() WHERE cif_number = ?", cifNumber);
    }

    @Override
    public void updateBalance(String accountNumber, BigDecimal newBalance) {
        jdbcTemplate.update("UPDATE customers SET balance = ? WHERE account_number = ?", newBalance, accountNumber);
    }

    @Override
    public void delete(String cifNumber) {
        String sql = "UPDATE customers SET " +
                "customer_name = 'Deleted Customer', " +
                "email = CONCAT('deleted_', cif_number, '@archive.local'), " +
                "password = '!ARCHIVED!', " +
                "phone = '0000000000', " +
                "aadhaar_number = CONCAT('9', LPAD(MOD(CRC32(cif_number), 100000000000), 11, '0')), " +
                "pan_number = CONCAT('DEL', LPAD(MOD(CRC32(cif_number), 10000000), 7, '0')), " +
                "status = 'CLOSED' " +
                "WHERE cif_number = ?";
        jdbcTemplate.update(sql, cifNumber);
    }

    @Override
    public String generateCifNumber() {
        Integer maxId = jdbcTemplate.queryForObject("SELECT MAX(CAST(SUBSTRING(cif_number, 4) AS UNSIGNED)) FROM customers", Integer.class);
        int nextId = (maxId != null ? maxId : 1000000) + 1;
        return "CIF" + nextId;
    }

    @Override
    public String generateAccountNumber() {
        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        Integer maxSeq = jdbcTemplate.queryForObject(
                "SELECT MAX(CAST(SUBSTRING(account_number, 12) AS UNSIGNED)) FROM customers WHERE account_number LIKE ?",
                Integer.class,
                "ACC" + dateStr + "%");
        int seq = (maxSeq != null ? maxSeq : 0) + 1;
        return "ACC" + dateStr + String.format("%03d", seq);
    }

    @Override
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCustomers", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM customers", Integer.class));
        stats.put("activeCustomers", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM customers WHERE status = 'ACTIVE'", Integer.class));
        stats.put("savingsCount", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM customers WHERE account_type = 'Savings'", Integer.class));
        stats.put("currentCount", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM customers WHERE account_type = 'Current'", Integer.class));
        return stats;
    }

    @Override
    public Map<String, Object> getStatsByEmployee(String employeeId) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("myCustomers", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM customers WHERE created_by = ?", Integer.class, employeeId));
        stats.put("totalCustomers", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM customers", Integer.class));
        return stats;
    }
}
