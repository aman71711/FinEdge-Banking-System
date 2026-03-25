package com.bms.account.integration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.Map;

@Component
public class UserServiceClient {

    private final RestTemplate restTemplate;
    private final String userServiceUrl;
    private final String internalApiKey;

    public UserServiceClient(RestTemplate restTemplate,
                             @Value("${user.service.url:http://localhost:8083}") String userServiceUrl,
                             @Value("${internal.api.key:FinEdgeInternalSyncKey2026!}") String internalApiKey) {
        this.restTemplate = restTemplate;
        this.userServiceUrl = userServiceUrl;
        this.internalApiKey = internalApiKey;
    }

    private HttpHeaders internalHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Internal-Key", internalApiKey);
        return headers;
    }

    public void syncCustomerBalance(String cifNumber, BigDecimal balance) {
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(Map.of("balance", balance), internalHeaders());
        restTemplate.exchange(userServiceUrl + "/api/customers/internal/" + cifNumber + "/balance",
                HttpMethod.PUT, request, Void.class);
    }
}
