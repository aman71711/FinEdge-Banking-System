package com.bms.account.dao;

import com.bms.account.model.Transaction;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public class TransactionDaoImpl implements TransactionDao {

    private final JdbcTemplate jdbcTemplate;

    public TransactionDaoImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void save(Transaction txn) {
        jdbcTemplate.update(
            "INSERT INTO transactions (reference_number, account_number, transaction_type, amount, balance_after, target_account, description) VALUES (?, ?, ?, ?, ?, ?, ?)",
            txn.getReferenceNumber(), txn.getAccountNumber(), txn.getTransactionType(),
            txn.getAmount(), txn.getBalanceAfter(), txn.getTargetAccount(), txn.getDescription()
        );
    }

    @Override
    public List<Transaction> findByAccountNumber(String accountNumber) {
        return jdbcTemplate.query(
            "SELECT * FROM transactions WHERE account_number = ? ORDER BY created_at DESC",
            (rs, rowNum) -> {
                Transaction t = new Transaction();
                t.setTransactionId(rs.getInt("transaction_id"));
                t.setReferenceNumber(rs.getString("reference_number"));
                t.setAccountNumber(rs.getString("account_number"));
                t.setTransactionType(rs.getString("transaction_type"));
                t.setAmount(rs.getBigDecimal("amount"));
                t.setBalanceAfter(rs.getBigDecimal("balance_after"));
                t.setTargetAccount(rs.getString("target_account"));
                t.setDescription(rs.getString("description"));
                t.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
                return t;
            },
            accountNumber
        );
    }

    @Override
    public List<Transaction> findAll() {
        return jdbcTemplate.query(
            "SELECT * FROM transactions ORDER BY created_at DESC",
            (rs, rowNum) -> {
                Transaction t = new Transaction();
                t.setTransactionId(rs.getInt("transaction_id"));
                t.setReferenceNumber(rs.getString("reference_number"));
                t.setAccountNumber(rs.getString("account_number"));
                t.setTransactionType(rs.getString("transaction_type"));
                t.setAmount(rs.getBigDecimal("amount"));
                t.setBalanceAfter(rs.getBigDecimal("balance_after"));
                t.setTargetAccount(rs.getString("target_account"));
                t.setDescription(rs.getString("description"));
                t.setCreatedAt(rs.getTimestamp("created_at").toLocalDateTime());
                return t;
            }
        );
    }

    @Override
    public String generateReferenceNumber() {
        return "TXN" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
    }
}
