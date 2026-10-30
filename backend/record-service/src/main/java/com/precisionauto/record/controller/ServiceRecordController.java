package com.precisionauto.record.controller;

import com.precisionauto.record.entity.ServiceRecord;
import com.precisionauto.record.service.ServiceRecordService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping
public class ServiceRecordController {

    private final ServiceRecordService recordService;

    public ServiceRecordController(ServiceRecordService recordService) {
        this.recordService = recordService;
    }

    @PostMapping("/records")
    public ResponseEntity<ServiceRecord> createRecord(@RequestBody ServiceRecord record) {
        ServiceRecord created = recordService.createRecord(record);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PostMapping("/internal/records")
    public ResponseEntity<ServiceRecord> createRecordInternal(@RequestBody ServiceRecord record) {
        ServiceRecord created = recordService.createRecord(record);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping("/records/{id}")
    public ResponseEntity<ServiceRecord> getRecordById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(recordService.getRecordById(id));
    }

    @GetMapping("/records")
    public ResponseEntity<List<ServiceRecord>> getAllRecords() {
        return ResponseEntity.ok(recordService.getAllRecords());
    }

    @GetMapping("/records/vehicle/{vehicleId}")
    public ResponseEntity<List<ServiceRecord>> getRecordsByVehicle(@PathVariable("vehicleId") Long vehicleId) {
        return ResponseEntity.ok(recordService.getRecordsByVehicleId(vehicleId));
    }

    @PutMapping("/records/{id}")
    public ResponseEntity<ServiceRecord> updateRecord(@PathVariable("id") Long id, @RequestBody ServiceRecord record) {
        return ResponseEntity.ok(recordService.updateRecord(id, record));
    }

    @DeleteMapping("/records/{id}")
    public ResponseEntity<Void> deleteRecord(@PathVariable("id") Long id) {
        recordService.deleteRecord(id);
        return ResponseEntity.noContent().build();
    }
}
