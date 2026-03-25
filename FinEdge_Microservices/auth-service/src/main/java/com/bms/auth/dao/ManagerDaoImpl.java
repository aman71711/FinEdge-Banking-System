package com.bms.auth.dao;

import com.bms.auth.model.Manager;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ManagerDaoImpl implements ManagerDao {

    private final JdbcTemplate jdbcTemplate;

    public ManagerDaoImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public Manager findByUsername(String username) {
        try {
            return jdbcTemplate.queryForObject(
                "SELECT * FROM managers WHERE username = ?",
                (rs, rowNum) -> new Manager(rs.getInt("id"), rs.getString("username"), rs.getString("password")),
                username
            );
        } catch (Exception e) {
            return null;
        }
    }

    @Override
    public void updatePassword(String username, String encodedPassword) {
        jdbcTemplate.update("UPDATE managers SET password = ? WHERE username = ?", encodedPassword, username);
    }
}
