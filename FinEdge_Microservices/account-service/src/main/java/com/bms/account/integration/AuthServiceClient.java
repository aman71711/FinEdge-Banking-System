package com.bms.account.integration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Component
public class AuthServiceClient {

    private final RestTemplate restTemplate;
    private final String authServiceUrl;

    public AuthServiceClient(RestTemplate restTemplate,
                             @Value("${auth.service.url:http://localhost:8081}") String authServiceUrl) {
        this.restTemplate = restTemplate;
        this.authServiceUrl = authServiceUrl;
    }

    /**
     * Verify a transaction OTP by calling auth-service.
     * Throws RuntimeException if OTP is invalid or expired.
     */
    public void verifyTransactionOtp(String otpToken, String otp) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, String>> request = new HttpEntity<>(
                    Map.of("otpToken", otpToken, "otp", otp), headers);
            restTemplate.postForEntity(
                    authServiceUrl + "/api/auth/transaction/verify-otp", request, Map.class);
        } catch (HttpClientErrorException e) {
            // Extract error message from auth-service response
            try {
                String body = e.getResponseBodyAsString();
                if (body.contains("\"error\"")) {
                    String errorMsg = body.split("\"error\":\"")[1].split("\"")[0];
                    throw new RuntimeException(errorMsg);
                }
            } catch (RuntimeException re) {
                if (re.getMessage() != null && !re.getMessage().contains("StringIndexOutOfBoundsException")) {
                    throw re;
                }
            }
            throw new RuntimeException("OTP verification failed");
        } catch (Exception e) {
            if (e instanceof RuntimeException) throw (RuntimeException) e;
            throw new RuntimeException("OTP verification service unavailable");
        }
    }
}
