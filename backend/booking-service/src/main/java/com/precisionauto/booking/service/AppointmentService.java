package com.precisionauto.booking.service;

import com.precisionauto.booking.entity.Appointment;
import com.precisionauto.booking.entity.AppointmentStatus;

import java.time.LocalDate;
import java.util.List;

public interface AppointmentService {
    Appointment createAppointment(Appointment appointment);
    Appointment getAppointmentById(Long id);
    List<Appointment> getAllAppointments();
    List<Appointment> getAppointmentsByCustomerId(Long customerId);
    List<Appointment> getAppointmentsByTechnicianId(Long technicianId);
    List<Appointment> getAppointmentsByDate(LocalDate date);
    Appointment updateAppointment(Long id, Appointment appointment);
    Appointment updateAppointmentStatus(Long id, AppointmentStatus status, String notes);
    Appointment assignBayAndTechnician(Long id, String serviceBay, Long technicianId);
    void cancelAppointment(Long id);
}
