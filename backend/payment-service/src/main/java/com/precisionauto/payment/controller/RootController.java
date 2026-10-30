package com.precisionauto.payment.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
public class RootController {

    @GetMapping("/")
    public ResponseEntity<Map<String, Object>> root() {
        Map<String, Object> status = new HashMap<>();
        status.put("service", "payment-service");
        status.put("status", "UP");
        status.put("port", 8085);
        status.put("description", "PrecisionAuto Care Payment & Receipt Microservice");
        return ResponseEntity.ok(status);
    }
}
