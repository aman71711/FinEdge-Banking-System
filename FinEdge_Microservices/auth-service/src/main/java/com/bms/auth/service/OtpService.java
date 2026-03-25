package com.bms.auth.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {

    private static final int OTP_LENGTH = 6;
    private static final int OTP_EXPIRY_MINUTES = 5;

    private final Map<String, OtpEntry> otpStore = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();

    public static class OtpEntry {
        private final String otp;
        private final String userId;
        private final String purpose; // LOGIN or TRANSACTION
        private final LocalDateTime expiresAt;
        private final Map<String, Object> metadata; // stores login data for later use

        public OtpEntry(String otp, String userId, String purpose, LocalDateTime expiresAt, Map<String, Object> metadata) {
            this.otp = otp;
            this.userId = userId;
            this.purpose = purpose;
            this.expiresAt = expiresAt;
            this.metadata = metadata;
        }

        public String getOtp() { return otp; }
        public String getUserId() { return userId; }
        public String getPurpose() { return purpose; }
        public LocalDateTime getExpiresAt() { return expiresAt; }
        public Map<String, Object> getMetadata() { return metadata; }
        public boolean isExpired() { return LocalDateTime.now().isAfter(expiresAt); }
    }

    /**
     * Generate a 6-digit OTP, store it, log it to console, and return the otpToken (UUID key).
     */
    public String generateOtp(String userId, String purpose, Map<String, Object> metadata) {
        String otp = generateRandomOtp();
        String otpToken = UUID.randomUUID().toString();
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES);

        otpStore.put(otpToken, new OtpEntry(otp, userId, purpose, expiresAt, metadata));

        // Console-based OTP delivery
        System.out.println();
        System.out.println("╔══════════════════════════════════════════════╗");
        System.out.println("║              OTP VERIFICATION                ║");
        System.out.println("╠══════════════════════════════════════════════╣");
        System.out.println("║  User    : " + padRight(userId, 33) + "║");
        System.out.println("║  Purpose : " + padRight(purpose, 33) + "║");
        if (metadata != null && metadata.containsKey("action") && metadata.containsKey("amount")) {
            String context = metadata.get("action") + " of Rs. " + metadata.get("amount");
            System.out.println("║  Context : " + padRight(context, 33) + "║");
        }
        System.out.println("║  OTP     : " + padRight(otp, 33) + "║");
        
        String formattedExpiry = java.time.format.DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm:ss a").format(expiresAt);
        System.out.println("║  Expires : " + padRight(formattedExpiry, 33) + "║");
        System.out.println("╚══════════════════════════════════════════════╝");
        System.out.println();

        return otpToken;
    }

    /**
     * Validate OTP against the stored otpToken. One-time use — removed after validation.
     * Returns the stored metadata on success.
     */
    public OtpEntry validateOtp(String otpToken, String otp) {
        if (otpToken == null || otp == null) {
            throw new RuntimeException("OTP token and OTP code are required");
        }

        OtpEntry entry = otpStore.get(otpToken);
        if (entry == null) {
            throw new RuntimeException("Invalid or expired OTP session");
        }

        if (entry.isExpired()) {
            otpStore.remove(otpToken);
            throw new RuntimeException("OTP has expired. Please request a new one");
        }

        if (!entry.getOtp().equals(otp.trim())) {
            throw new RuntimeException("Invalid OTP. Please try again");
        }

        // One-time use — remove after successful validation
        otpStore.remove(otpToken);
        return entry;
    }

    /**
     * Validate OTP for transaction purpose specifically.
     * Returns true on success, throws RuntimeException on failure.
     */
    public boolean validateTransactionOtp(String otpToken, String otp) {
        OtpEntry entry = validateOtp(otpToken, otp);
        if (!"TRANSACTION".equals(entry.getPurpose())) {
            throw new RuntimeException("Invalid OTP type");
        }
        return true;
    }

    private String generateRandomOtp() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < OTP_LENGTH; i++) {
            sb.append(random.nextInt(10));
        }
        return sb.toString();
    }

    private String padRight(String s, int n) {
        if (s.length() >= n) return s.substring(0, n);
        return s + " ".repeat(n - s.length());
    }

    /**
     * Cleanup expired OTPs every 2 minutes.
     */
    @Scheduled(fixedRate = 120000)
    public void cleanupExpiredOtps() {
        otpStore.entrySet().removeIf(entry -> entry.getValue().isExpired());
    }
}
