package com.precisionauto.billing.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
public class RootController {

    @GetMapping({"/", "/actuator/info", "/actuator/health"})
    public ResponseEntity<Map<String, Object>> getRootStatus() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("service", "PrecisionAuto Care — Billing Service");
        response.put("status", "UP");
        response.put("port", 8084);
        response.put("message",
                "Billing Microservice is operational. Open http://localhost:3000 for the frontend web application.");
        return ResponseEntity.ok(response);
    }
}
