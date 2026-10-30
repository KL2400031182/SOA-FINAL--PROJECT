package com.precisionauto.booking.service;

import com.precisionauto.booking.client.RecordServiceFeignClient;
import com.precisionauto.booking.dto.CreateRecordRequest;
import com.precisionauto.booking.entity.Appointment;
import com.precisionauto.booking.entity.AppointmentStatus;
import com.precisionauto.booking.exception.BookingCollisionException;
import com.precisionauto.booking.exception.InvalidAppointmentException;
import com.precisionauto.booking.exception.ResourceNotFoundException;
import com.precisionauto.booking.repository.AppointmentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class AppointmentServiceImpl implements AppointmentService {

    private static final Logger log = LoggerFactory.getLogger(AppointmentServiceImpl.class);

    private final AppointmentRepository appointmentRepository;
    private final RecordServiceFeignClient recordServiceFeignClient;

    public AppointmentServiceImpl(AppointmentRepository appointmentRepository,
                                  RecordServiceFeignClient recordServiceFeignClient) {
        this.appointmentRepository = appointmentRepository;
        this.recordServiceFeignClient = recordServiceFeignClient;
    }

    @Override
    public Appointment createAppointment(Appointment appointment) {
        validateAppointmentInput(appointment);

        // Collision Check Logic: newStart < existingEnd AND newEnd > existingStart
        List<Appointment> collisions = appointmentRepository.findOverlappingAppointments(
                appointment.getServiceBay(),
                appointment.getServiceDate(),
                appointment.getStartTime(),
                appointment.getEndTime()
        );

        if (!collisions.isEmpty()) {
            throw new BookingCollisionException("Service bay is already booked for the selected time.");
        }

        if (appointment.getStatus() == null) {
            appointment.setStatus(AppointmentStatus.PENDING);
        }

        return appointmentRepository.save(appointment);
    }

    @Override
    public Appointment getAppointmentById(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));
    }

    @Override
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }

    @Override
    public List<Appointment> getAppointmentsByCustomerId(Long customerId) {
        return appointmentRepository.findByCustomerId(customerId);
    }

    @Override
    public List<Appointment> getAppointmentsByTechnicianId(Long technicianId) {
        return appointmentRepository.findByTechnicianId(technicianId);
    }

    @Override
    public List<Appointment> getAppointmentsByDate(LocalDate date) {
        return appointmentRepository.findByServiceDate(date);
    }

    @Override
    public Appointment updateAppointment(Long id, Appointment apptDetails) {
        Appointment existing = getAppointmentById(id);
        validateAppointmentInput(apptDetails);

        List<Appointment> collisions = appointmentRepository.findOverlappingAppointmentsExcludingId(
                apptDetails.getServiceBay(),
                apptDetails.getServiceDate(),
                apptDetails.getStartTime(),
                apptDetails.getEndTime(),
                id
        );

        if (!collisions.isEmpty()) {
            throw new BookingCollisionException("Service bay is already booked for the selected time.");
        }

        existing.setServiceType(apptDetails.getServiceType());
        existing.setServiceDate(apptDetails.getServiceDate());
        existing.setStartTime(apptDetails.getStartTime());
        existing.setEndTime(apptDetails.getEndTime());
        existing.setServiceBay(apptDetails.getServiceBay());
        existing.setTechnicianId(apptDetails.getTechnicianId());
        existing.setNotes(apptDetails.getNotes());
        if (apptDetails.getStatus() != null) {
            existing.setStatus(apptDetails.getStatus());
        }

        return appointmentRepository.save(existing);
    }

    @Override
    public Appointment updateAppointmentStatus(Long id, AppointmentStatus status, String notes) {
        Appointment appointment = getAppointmentById(id);
        AppointmentStatus previousStatus = appointment.getStatus();
        appointment.setStatus(status);
        if (notes != null && !notes.trim().isEmpty()) {
            appointment.setNotes(notes);
        }

        Appointment saved = appointmentRepository.save(appointment);

        // Inter-service workflow: When status transitions to COMPLETED, trigger Record Service
        if (status == AppointmentStatus.COMPLETED && previousStatus != AppointmentStatus.COMPLETED) {
            triggerRecordServiceCreation(saved);
        }

        return saved;
    }

    @Override
    public Appointment assignBayAndTechnician(Long id, String serviceBay, Long technicianId) {
        Appointment appointment = getAppointmentById(id);
        appointment.setServiceBay(serviceBay);
        appointment.setTechnicianId(technicianId);

        List<Appointment> collisions = appointmentRepository.findOverlappingAppointmentsExcludingId(
                serviceBay,
                appointment.getServiceDate(),
                appointment.getStartTime(),
                appointment.getEndTime(),
                id
        );

        if (!collisions.isEmpty()) {
            throw new BookingCollisionException("Service bay is already booked for the selected time.");
        }

        return appointmentRepository.save(appointment);
    }

    @Override
    public void cancelAppointment(Long id) {
        Appointment appointment = getAppointmentById(id);
        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);
    }

    private void validateAppointmentInput(Appointment appt) {
        if (appt.getServiceDate() == null) {
            throw new InvalidAppointmentException("Please select a service date.");
        }
        if (appt.getStartTime() == null || appt.getEndTime() == null) {
            throw new InvalidAppointmentException("Start time and end time are required.");
        }
        if (!appt.getStartTime().isBefore(appt.getEndTime())) {
            throw new InvalidAppointmentException("Start time must be before end time.");
        }
        if (appt.getServiceBay() == null || appt.getServiceBay().trim().isEmpty()) {
            throw new InvalidAppointmentException("Please select a service bay.");
        }
    }

    private void triggerRecordServiceCreation(Appointment appt) {
        try {
            CreateRecordRequest recordReq = new CreateRecordRequest(
                    appt.getVehicleId(),
                    appt.getId(),
                    appt.getTechnicianId(),
                    appt.getServiceDate(),
                    50000, // Default/current mileage
                    appt.getServiceType(),
                    "Service completed for appointment #" + appt.getId() + " - " + appt.getServiceType(),
                    "Standard Oil Filter, Engine Oil",
                    2.5,
                    appt.getNotes() != null ? appt.getNotes() : "Service completed successfully.",
                    "COMPLETED"
            );
            recordServiceFeignClient.createServiceRecordInternal(recordReq);
            log.info("Successfully triggered Record Service for appointment ID: {}", appt.getId());
        } catch (Exception e) {
            log.error("Failed to notify Record Service for appointment ID {}: {}", appt.getId(), e.getMessage());
        }
    }
}
