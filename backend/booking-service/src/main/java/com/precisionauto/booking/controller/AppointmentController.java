package com.precisionauto.booking.controller;

import com.precisionauto.booking.entity.Appointment;
import com.precisionauto.booking.entity.AppointmentStatus;
import com.precisionauto.booking.service.AppointmentService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/bookings/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping
    public ResponseEntity<Appointment> createAppointment(@RequestBody Appointment appointment) {
        Appointment created = appointmentService.createAppointment(appointment);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Appointment> getAppointmentById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(appointmentService.getAppointmentById(id));
    }

    @GetMapping
    public ResponseEntity<List<Appointment>> getAllAppointments(
            @RequestParam(name = "date", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(name = "customerId", required = false) Long customerId,
            @RequestParam(name = "technicianId", required = false) Long technicianId) {
        if (date != null) {
            return ResponseEntity.ok(appointmentService.getAppointmentsByDate(date));
        }
        if (customerId != null) {
            return ResponseEntity.ok(appointmentService.getAppointmentsByCustomerId(customerId));
        }
        if (technicianId != null) {
            return ResponseEntity.ok(appointmentService.getAppointmentsByTechnicianId(technicianId));
        }
        return ResponseEntity.ok(appointmentService.getAllAppointments());
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Appointment>> getAppointmentsByCustomer(@PathVariable("customerId") Long customerId) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByCustomerId(customerId));
    }

    @GetMapping("/technician/{technicianId}")
    public ResponseEntity<List<Appointment>> getAppointmentsByTechnician(@PathVariable("technicianId") Long technicianId) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByTechnicianId(technicianId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Appointment> updateAppointment(@PathVariable("id") Long id, @RequestBody Appointment appointment) {
        return ResponseEntity.ok(appointmentService.updateAppointment(id, appointment));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Appointment> updateStatus(
            @PathVariable("id") Long id,
            @RequestParam("status") AppointmentStatus status,
            @RequestParam(name = "notes", required = false) String notes) {
        return ResponseEntity.ok(appointmentService.updateAppointmentStatus(id, status, notes));
    }

    @PutMapping("/{id}/assign")
    public ResponseEntity<Appointment> assignBayAndTechnician(
            @PathVariable("id") Long id,
            @RequestParam("serviceBay") String serviceBay,
            @RequestParam("technicianId") Long technicianId) {
        return ResponseEntity.ok(appointmentService.assignBayAndTechnician(id, serviceBay, technicianId));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelAppointment(@PathVariable("id") Long id) {
        appointmentService.cancelAppointment(id);
        return ResponseEntity.noContent().build();
    }
}
