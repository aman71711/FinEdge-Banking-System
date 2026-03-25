package com.bms.user.integration;

import com.bms.user.model.Customer;
import com.bms.user.model.Employee;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@Component
public class AuthServiceClient {

    private final RestTemplate restTemplate;
    private final String authServiceUrl;
    private final String internalApiKey;

    public AuthServiceClient(RestTemplate restTemplate,
                 @Value("${auth.service.url:http://localhost:8081}") String authServiceUrl,
                 @Value("${internal.api.key:FinEdgeInternalSyncKey2026!}") String internalApiKey) {
        this.restTemplate = restTemplate;
        this.authServiceUrl = authServiceUrl;
    this.internalApiKey = internalApiKey;
    }

    private HttpHeaders internalHeaders() {
    HttpHeaders headers = new HttpHeaders();
    headers.set("X-Internal-Key", internalApiKey);
    return headers;
    }

    public void syncCustomer(Customer customer) {
    HttpEntity<Customer> request = new HttpEntity<>(customer, internalHeaders());
    restTemplate.postForEntity(authServiceUrl + "/api/auth/internal/customers/sync", request, Void.class);
    }

    public void syncEmployee(Employee employee) {
    HttpEntity<Employee> request = new HttpEntity<>(employee, internalHeaders());
    restTemplate.postForEntity(authServiceUrl + "/api/auth/internal/employees/sync", request, Void.class);
    }

    public void syncCustomerStatus(String cifNumber, String status) {
    HttpEntity<Map<String, String>> request = new HttpEntity<>(Map.of("status", status), internalHeaders());
    restTemplate.exchange(authServiceUrl + "/api/auth/internal/customers/" + cifNumber + "/status",
        HttpMethod.PUT, request, Void.class);
    }

    public void syncEmployeeStatus(String employeeId, String status) {
    HttpEntity<Map<String, String>> request = new HttpEntity<>(Map.of("status", status), internalHeaders());
    restTemplate.exchange(authServiceUrl + "/api/auth/internal/employees/" + employeeId + "/status",
        HttpMethod.PUT, request, Void.class);
    }

    public void syncCustomerPassword(String cifNumber, String encodedPassword, boolean firstLogin) {
    HttpEntity<Map<String, Object>> request = new HttpEntity<>(
        Map.of("encodedPassword", encodedPassword, "firstLogin", firstLogin), internalHeaders());
    restTemplate.exchange(authServiceUrl + "/api/auth/internal/customers/" + cifNumber + "/password",
        HttpMethod.PUT, request, Void.class);
    }

    public void syncEmployeePassword(String employeeId, String encodedPassword, boolean firstLogin) {
    HttpEntity<Map<String, Object>> request = new HttpEntity<>(
        Map.of("encodedPassword", encodedPassword, "firstLogin", firstLogin), internalHeaders());
    restTemplate.exchange(authServiceUrl + "/api/auth/internal/employees/" + employeeId + "/password",
        HttpMethod.PUT, request, Void.class);
    }

    public void deleteCustomer(String cifNumber) {
    HttpEntity<Void> request = new HttpEntity<>(internalHeaders());
    restTemplate.exchange(authServiceUrl + "/api/auth/internal/customers/" + cifNumber,
        HttpMethod.DELETE, request, Void.class);
    }

    public void deleteEmployee(String employeeId) {
    HttpEntity<Void> request = new HttpEntity<>(internalHeaders());
    restTemplate.exchange(authServiceUrl + "/api/auth/internal/employees/" + employeeId,
        HttpMethod.DELETE, request, Void.class);
    }
}
