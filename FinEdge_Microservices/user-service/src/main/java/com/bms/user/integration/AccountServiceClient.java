package com.bms.user.integration;

import com.bms.user.model.Customer;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Component
public class AccountServiceClient {

    private final RestTemplate restTemplate;
    private final String accountServiceUrl;
    private final String internalApiKey;

    public AccountServiceClient(RestTemplate restTemplate,
                                @Value("${account.service.url:http://localhost:8082}") String accountServiceUrl,
                                @Value("${internal.api.key:FinEdgeInternalSyncKey2026!}") String internalApiKey) {
        this.restTemplate = restTemplate;
        this.accountServiceUrl = accountServiceUrl;
        this.internalApiKey = internalApiKey;
    }

    private HttpHeaders internalHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-Internal-Key", internalApiKey);
        return headers;
    }

    public void syncCustomer(Customer customer) {
        HttpEntity<Customer> request = new HttpEntity<>(customer, internalHeaders());
        restTemplate.postForEntity(accountServiceUrl + "/api/account/internal/customers/sync", request, Void.class);
    }

    public void syncCustomerStatus(String cifNumber, String status) {
        HttpEntity<Map<String, String>> request = new HttpEntity<>(Map.of("status", status), internalHeaders());
        restTemplate.exchange(accountServiceUrl + "/api/account/internal/customers/" + cifNumber + "/status",
                HttpMethod.PUT, request, Void.class);
    }

    public void deleteCustomer(String cifNumber) {
        HttpEntity<Void> request = new HttpEntity<>(internalHeaders());
        restTemplate.exchange(accountServiceUrl + "/api/account/internal/customers/" + cifNumber,
                HttpMethod.DELETE, request, Void.class);
    }
}
