package com.bms.account.service;

import com.bms.account.dao.CustomerDao;
import com.bms.account.dao.TransactionDao;
import com.bms.account.integration.UserServiceClient;
import com.bms.account.model.Customer;
import com.bms.account.model.Transaction;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AccountService {

    private final CustomerDao customerDao;
    private final TransactionDao transactionDao;
    private final UserServiceClient userServiceClient;

    private static final BigDecimal MIN_BALANCE = new BigDecimal("500");
    private static final BigDecimal MIN_TRANSACTION = new BigDecimal("100");
    private static final BigDecimal MAX_DEPOSIT = new BigDecimal("5000000");
    private static final BigDecimal MINOR_DAILY_WITHDRAWAL_LIMIT = new BigDecimal("5000");

    public AccountService(CustomerDao customerDao, TransactionDao transactionDao, UserServiceClient userServiceClient) {
        this.customerDao = customerDao;
        this.transactionDao = transactionDao;
        this.userServiceClient = userServiceClient;
    }

    public Map<String, Object> getBalance(String cifNumber) {
        Customer customer = customerDao.findByCifNumber(cifNumber);
        if (customer == null) throw new RuntimeException("Customer not found");

        Map<String, Object> result = new HashMap<>();
        result.put("cifNumber", customer.getCifNumber());
        result.put("accountNumber", customer.getAccountNumber());
        result.put("customerName", customer.getCustomerName());
        result.put("balance", customer.getBalance());
        result.put("accountType", customer.getAccountType());
        result.put("ifscCode", customer.getIfscCode());
        return result;
    }

    @Transactional
    public Map<String, Object> deposit(String cifNumber, BigDecimal amount, String description) {
        Customer customer = customerDao.findByCifNumber(cifNumber);
        if (customer == null) throw new RuntimeException("Customer not found");
        if (!"ACTIVE".equals(customer.getStatus())) throw new RuntimeException("Account is not active");

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0)
            throw new RuntimeException("Amount must be greater than zero");
        if (amount.compareTo(MIN_TRANSACTION) < 0)
            throw new RuntimeException("Minimum deposit amount is ₹100");
        if (amount.compareTo(MAX_DEPOSIT) > 0)
            throw new RuntimeException("Maximum deposit amount is ₹50,00,000 per transaction");

        BigDecimal newBalance = customer.getBalance().add(amount);
        customerDao.updateBalance(customer.getAccountNumber(), newBalance);
        userServiceClient.syncCustomerBalance(customer.getCifNumber(), newBalance);

        Transaction txn = new Transaction();
        txn.setReferenceNumber(transactionDao.generateReferenceNumber());
        txn.setAccountNumber(customer.getAccountNumber());
        txn.setTransactionType("DEPOSIT");
        txn.setAmount(amount);
        txn.setBalanceAfter(newBalance);
        txn.setDescription(description != null ? description : "Cash Deposit");
        transactionDao.save(txn);

        Map<String, Object> result = new HashMap<>();
        result.put("referenceNumber", txn.getReferenceNumber());
        result.put("amount", amount);
        result.put("newBalance", newBalance);
        result.put("transactionType", "DEPOSIT");
        return result;
    }

    @Transactional
    public Map<String, Object> withdraw(String cifNumber, BigDecimal amount, String description) {
        Customer customer = customerDao.findByCifNumber(cifNumber);
        if (customer == null) throw new RuntimeException("Customer not found");
        if (!"ACTIVE".equals(customer.getStatus())) throw new RuntimeException("Account is not active");

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0)
            throw new RuntimeException("Amount must be greater than zero");
        if (amount.compareTo(MIN_TRANSACTION) < 0)
            throw new RuntimeException("Minimum withdrawal amount is ₹100");

        if (customer.getIsMinor()) {
            BigDecimal todayWithdrawals = getTodayWithdrawals(customer.getAccountNumber());
            if (todayWithdrawals.add(amount).compareTo(MINOR_DAILY_WITHDRAWAL_LIMIT) > 0)
                throw new RuntimeException("Minor accounts: Maximum withdrawal limit is ₹5,000 per day");
        }

        BigDecimal newBalance = customer.getBalance().subtract(amount);
        if (newBalance.compareTo(MIN_BALANCE) < 0)
            throw new RuntimeException("Insufficient funds. Minimum balance of ₹500 must be maintained");

        customerDao.updateBalance(customer.getAccountNumber(), newBalance);
        userServiceClient.syncCustomerBalance(customer.getCifNumber(), newBalance);

        Transaction txn = new Transaction();
        txn.setReferenceNumber(transactionDao.generateReferenceNumber());
        txn.setAccountNumber(customer.getAccountNumber());
        txn.setTransactionType("WITHDRAWAL");
        txn.setAmount(amount);
        txn.setBalanceAfter(newBalance);
        txn.setDescription(description != null ? description : "Cash Withdrawal");
        transactionDao.save(txn);

        Map<String, Object> result = new HashMap<>();
        result.put("referenceNumber", txn.getReferenceNumber());
        result.put("amount", amount);
        result.put("newBalance", newBalance);
        result.put("transactionType", "WITHDRAWAL");
        return result;
    }

    @Transactional
    public Map<String, Object> transfer(String cifNumber, String targetAccountNumber, BigDecimal amount, String description) {
        Customer sender = customerDao.findByCifNumber(cifNumber);
        if (sender == null) throw new RuntimeException("Sender account not found");
        if (!"ACTIVE".equals(sender.getStatus())) throw new RuntimeException("Your account is not active");
        if (sender.getIsMinor()) throw new RuntimeException("Minor accounts cannot make fund transfers");

        Customer receiver = customerDao.findByAccountNumber(targetAccountNumber);
        if (receiver == null) throw new RuntimeException("Target account not found");
        if (!"ACTIVE".equals(receiver.getStatus())) throw new RuntimeException("Target account is not active");
        if (sender.getAccountNumber().equals(targetAccountNumber))
            throw new RuntimeException("Cannot transfer to your own account");

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0)
            throw new RuntimeException("Amount must be greater than zero");
        if (amount.compareTo(MIN_TRANSACTION) < 0)
            throw new RuntimeException("Minimum transfer amount is ₹100");
        if (amount.compareTo(MAX_DEPOSIT) > 0)
            throw new RuntimeException("Maximum transfer amount is ₹50,00,000 per transaction");

        BigDecimal senderNewBalance = sender.getBalance().subtract(amount);
        if (senderNewBalance.compareTo(MIN_BALANCE) < 0)
            throw new RuntimeException("Insufficient funds. Minimum balance of ₹500 must be maintained");

        BigDecimal receiverNewBalance = receiver.getBalance().add(amount);

        customerDao.updateBalance(sender.getAccountNumber(), senderNewBalance);
        customerDao.updateBalance(targetAccountNumber, receiverNewBalance);
        userServiceClient.syncCustomerBalance(sender.getCifNumber(), senderNewBalance);
        userServiceClient.syncCustomerBalance(receiver.getCifNumber(), receiverNewBalance);

        String refNum = transactionDao.generateReferenceNumber();
        Transaction senderTxn = new Transaction();
        senderTxn.setReferenceNumber(refNum);
        senderTxn.setAccountNumber(sender.getAccountNumber());
        senderTxn.setTransactionType("TRANSFER");
        senderTxn.setAmount(amount);
        senderTxn.setBalanceAfter(senderNewBalance);
        senderTxn.setTargetAccount(targetAccountNumber);
        senderTxn.setDescription(description != null ? description : "Fund Transfer to " + targetAccountNumber);
        transactionDao.save(senderTxn);

        Transaction receiverTxn = new Transaction();
        receiverTxn.setReferenceNumber(transactionDao.generateReferenceNumber());
        receiverTxn.setAccountNumber(targetAccountNumber);
        receiverTxn.setTransactionType("CREDIT");
        receiverTxn.setAmount(amount);
        receiverTxn.setBalanceAfter(receiverNewBalance);
        receiverTxn.setTargetAccount(sender.getAccountNumber());
        receiverTxn.setDescription("Fund Transfer from " + sender.getAccountNumber());
        transactionDao.save(receiverTxn);

        Map<String, Object> result = new HashMap<>();
        result.put("referenceNumber", refNum);
        result.put("amount", amount);
        result.put("newBalance", senderNewBalance);
        result.put("targetAccount", targetAccountNumber);
        result.put("targetName", receiver.getCustomerName());
        result.put("transactionType", "TRANSFER");
        return result;
    }

    public List<Transaction> getTransactions(String cifNumber) {
        Customer customer = customerDao.findByCifNumber(cifNumber);
        if (customer == null) throw new RuntimeException("Customer not found");
        return transactionDao.findByAccountNumber(customer.getAccountNumber());
    }

    public List<Transaction> getAllTransactions() {
        return transactionDao.findAll();
    }

    public void syncCustomer(Customer customer) {
        if (customer == null || customer.getCifNumber() == null || customer.getCifNumber().trim().isEmpty()) {
            throw new RuntimeException("Invalid customer payload for sync");
        }
        customerDao.upsertCustomer(customer);

        // Re-read from DB to get the actual stored account_number
        // (ON DUPLICATE KEY UPDATE does not change account_number to avoid FK violations)
        Customer stored = customerDao.findByCifNumber(customer.getCifNumber());
        String accountNumber = stored != null ? stored.getAccountNumber() : customer.getAccountNumber();

        // Ensure initial balance appears in statement for newly synced customers.
        if (customer.getBalance() != null
                && customer.getBalance().compareTo(BigDecimal.ZERO) > 0
                && transactionDao.findByAccountNumber(accountNumber).isEmpty()) {
            Transaction openingTxn = new Transaction();
            openingTxn.setReferenceNumber(transactionDao.generateReferenceNumber());
            openingTxn.setAccountNumber(accountNumber);
            openingTxn.setTransactionType("OPENING_BALANCE");
            openingTxn.setAmount(customer.getBalance());
            openingTxn.setBalanceAfter(customer.getBalance());
            openingTxn.setDescription("Initial account opening balance");
            transactionDao.save(openingTxn);
        }
    }

    public void syncCustomerStatus(String cifNumber, String status) {
        customerDao.updateStatus(cifNumber, status);
    }

    public void deleteCustomer(String cifNumber) {
        Customer customer = customerDao.findByCifNumber(cifNumber);
        if (customer == null) {
            return;
        }
        if (customerDao.hasTransactions(customer.getAccountNumber())) {
            // Preserve transaction history while removing personally identifiable data.
            customerDao.archiveCustomer(cifNumber);
            return;
        }
        customerDao.delete(cifNumber);
    }

    private BigDecimal getTodayWithdrawals(String accountNumber) {
        List<Transaction> transactions = transactionDao.findByAccountNumber(accountNumber);
        return transactions.stream()
                .filter(t -> "WITHDRAWAL".equals(t.getTransactionType()))
                .filter(t -> t.getCreatedAt() != null
                        && t.getCreatedAt().toLocalDate().equals(java.time.LocalDate.now()))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
