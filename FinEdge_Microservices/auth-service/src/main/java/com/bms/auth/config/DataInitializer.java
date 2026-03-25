package com.bms.auth.config;

import com.bms.auth.dao.ManagerDao;
import com.bms.auth.model.Manager;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final ManagerDao managerDao;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(ManagerDao managerDao, PasswordEncoder passwordEncoder) {
        this.managerDao = managerDao;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        Manager manager = managerDao.findByUsername("admin");
        if (manager != null && !manager.getPassword().startsWith("$2a$")
                && !manager.getPassword().startsWith("$2b$")) {
            managerDao.updatePassword("admin", passwordEncoder.encode(manager.getPassword()));
            System.out.println("[Auth Service] Default manager password hashed successfully.");
        }
    }
}
