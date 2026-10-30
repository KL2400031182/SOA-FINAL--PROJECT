package com.precisionauto.gateway.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
public class RootController {

    @GetMapping({"/", "/actuator/info", "/actuator/health"})
    public ResponseEntity<Map<String, Object>> getRootGatewayStatus() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("service", "PrecisionAuto Care — API Gateway");
        response.put("status", "UP");
        response.put("port", 8080);
        response.put("message", "Spring Cloud API Gateway is running and routing microservices via Eureka Discovery.");
        response.put("routes", List.of(
                "POST /auth/login -> AUTH-SERVICE (8081)",
                "POST /auth/register -> AUTH-SERVICE (8081)",
                "GET/POST/PUT/DELETE /bookings/** -> BOOKING-SERVICE (8082)",
                "GET/POST/PUT/DELETE /vehicles/** -> BOOKING-SERVICE (8082)",
                "GET/POST/PUT/DELETE /records/** -> RECORD-SERVICE (8083)",
                "GET/POST/PUT/DELETE /billing/** -> BILLING-SERVICE (8084)"
        ));
        response.put("frontendUrl", "http://localhost:3000");
        response.put("eurekaDashboard", "http://localhost:8761");
        return ResponseEntity.ok(response);
    }
}
