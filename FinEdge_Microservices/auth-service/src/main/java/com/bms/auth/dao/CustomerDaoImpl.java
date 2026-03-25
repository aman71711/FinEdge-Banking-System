package com.bms.auth.dao;

import com.bms.auth.model.Customer;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.Date;

@Repository
public class CustomerDaoImpl implements CustomerDao {

    private final JdbcTemplate jdbcTemplate;

    public CustomerDaoImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Customer findByCifNumber(String cifNumber) {
        try {
            return jdbcTemplate.queryForObject(
                "SELECT * FROM customers WHERE cif_number = ?",
                (rs, rowNum) -> {
                    Customer c = new Customer();
                    c.setCifNumber(rs.getString("cif_number"));
                    c.setAccountNumber(rs.getString("account_number"));
                    c.setCustomerName(rs.getString("customer_name"));
                    c.setEmail(rs.getString("email"));
                    c.setPassword(rs.getString("password"));
                    c.setPhone(rs.getString("phone"));
                    Date dob = rs.getDate("dob");
                    if (dob != null) c.setDob(dob.toLocalDate());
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
                    c.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
                    return c;
                },
                cifNumber
            );
        } catch (Exception e) {
            return null;
        }
    }

        @Override
        public void upsertCustomer(Customer customer) {
        String sql = "INSERT INTO customers (cif_number, account_number, customer_name, email, password, phone, dob, age, gender, city, account_type, balance, aadhaar_number, pan_number, ifsc_code, address, marital_status, guardian_name, is_minor, status, first_login, created_by) " +
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) " +
                    "ON DUPLICATE KEY UPDATE customer_name = VALUES(customer_name), email = VALUES(email), password = COALESCE(VALUES(password), password), phone = VALUES(phone), dob = VALUES(dob), age = VALUES(age), gender = VALUES(gender), city = VALUES(city), account_type = VALUES(account_type), balance = VALUES(balance), aadhaar_number = VALUES(aadhaar_number), pan_number = VALUES(pan_number), ifsc_code = VALUES(ifsc_code), address = VALUES(address), marital_status = VALUES(marital_status), guardian_name = VALUES(guardian_name), is_minor = VALUES(is_minor), status = VALUES(status), first_login = VALUES(first_login), created_by = VALUES(created_by)";

        jdbcTemplate.update(sql,
            customer.getCifNumber(), customer.getAccountNumber(), customer.getCustomerName(),
            customer.getEmail(), customer.getPassword(), customer.getPhone(), customer.getDob(),
            customer.getAge(), customer.getGender(), customer.getCity(), customer.getAccountType(),
            customer.getBalance(), customer.getAadhaarNumber(), customer.getPanNumber(),
            customer.getIfscCode(), customer.getAddress(), customer.getMaritalStatus(),
            customer.getGuardianName(), customer.getIsMinor(), customer.getStatus(),
            customer.isFirstLogin(), customer.getCreatedBy());
        }

    @Override
    public void updateStatus(String cifNumber, String status) {
        jdbcTemplate.update("UPDATE customers SET status = ? WHERE cif_number = ?", status, cifNumber);
    }

    @Override
    public void delete(String cifNumber) {
        jdbcTemplate.update("DELETE FROM customers WHERE cif_number = ?", cifNumber);
    }

    @Override
    public void updatePassword(String cifNumber, String encodedPassword) {
        jdbcTemplate.update("UPDATE customers SET password = ?, first_login = FALSE WHERE cif_number = ?",
                encodedPassword, cifNumber);
    }

    @Override
    public void resetPassword(String cifNumber, String encodedPassword) {
        jdbcTemplate.update("UPDATE customers SET password = ?, first_login = TRUE WHERE cif_number = ?",
                encodedPassword, cifNumber);
    }

    @Override
    public void updateLastLogin(String cifNumber) {
        jdbcTemplate.update("UPDATE customers SET last_login = NOW() WHERE cif_number = ?", cifNumber);
    }
}
