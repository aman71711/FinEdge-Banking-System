package com.bms.auth.dao;

import com.bms.auth.model.Manager;

public interface ManagerDao {
    Manager findByUsername(String username);
    void updatePassword(String username, String encodedPassword);
}
