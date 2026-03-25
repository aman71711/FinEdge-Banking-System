package com.bms.auth.integration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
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

    private HttpHeaders createInternalHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Internal-Key", internalApiKey);
        headers.set("Content-Type", "application/json");
        return headers;
    }

    public void syncCustomerLastLogin(String cifNumber) {
        String url = userServiceUrl + "/api/customers/internal/" + cifNumber + "/last-login";
        HttpEntity<?> entity = new HttpEntity<>(null, createInternalHeaders());
        restTemplate.exchange(url, HttpMethod.PUT, entity, Void.class);
    }

    public void syncEmployeeLastLogin(String employeeId) {
        String url = userServiceUrl + "/api/employees/internal/" + employeeId + "/last-login";
        HttpEntity<?> entity = new HttpEntity<>(null, createInternalHeaders());
        restTemplate.exchange(url, HttpMethod.PUT, entity, Void.class);
    }
}
