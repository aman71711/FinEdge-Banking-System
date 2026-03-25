package com.bms.account.dao;

import com.bms.account.model.Transaction;
import java.util.List;

public interface TransactionDao {
    void save(Transaction transaction);
    List<Transaction> findByAccountNumber(String accountNumber);
    List<Transaction> findAll();
    String generateReferenceNumber();
}
