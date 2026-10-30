package com.precisionauto.booking.service;

import com.precisionauto.booking.client.RecordServiceFeignClient;
import com.precisionauto.booking.entity.Appointment;
import com.precisionauto.booking.entity.AppointmentStatus;
import com.precisionauto.booking.exception.BookingCollisionException;
import com.precisionauto.booking.exception.InvalidAppointmentException;
import com.precisionauto.booking.repository.AppointmentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class BookingServiceTest {

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private RecordServiceFeignClient recordServiceFeignClient;

    @InjectMocks
    private AppointmentServiceImpl appointmentService;

    private Appointment appointment1;

    @BeforeEach
    void setUp() {
        appointment1 = new Appointment(
                1L, 101L, 201L, "Oil Change",
                LocalDate.now().plusDays(1),
                LocalTime.of(10, 0), LocalTime.of(11, 30),
                "Bay-1", 301L, AppointmentStatus.CONFIRMED, "Standard maintenance"
        );
    }

    @Test
    void testCreateAppointmentSuccess() {
        when(appointmentRepository.findOverlappingAppointments(
                anyString(), any(LocalDate.class), any(LocalTime.class), any(LocalTime.class)
        )).thenReturn(Collections.emptyList());
        when(appointmentRepository.save(any(Appointment.class))).thenReturn(appointment1);

        Appointment created = appointmentService.createAppointment(appointment1);

        assertNotNull(created);
        assertEquals("Bay-1", created.getServiceBay());
        verify(appointmentRepository, times(1)).save(any(Appointment.class));
    }

    @Test
    void testCreateAppointmentCollisionThrowsBookingCollisionException() {
        // Mock overlapping collision returned from repository query (newStart < existingEnd AND newEnd > existingStart)
        when(appointmentRepository.findOverlappingAppointments(
                eq("Bay-1"), any(LocalDate.class), any(LocalTime.class), any(LocalTime.class)
        )).thenReturn(List.of(appointment1));

        Appointment overlappingAppt = new Appointment(
                2L, 102L, 202L, "Brake Service",
                appointment1.getServiceDate(),
                LocalTime.of(10, 30), LocalTime.of(12, 0),
                "Bay-1", 302L, AppointmentStatus.PENDING, "Brake check"
        );

        BookingCollisionException exception = assertThrows(
                BookingCollisionException.class,
                () -> appointmentService.createAppointment(overlappingAppt)
        );

        assertEquals("Service bay is already booked for the selected time.", exception.getMessage());
        verify(appointmentRepository, never()).save(any(Appointment.class));
    }

    @Test
    void testInvalidTimeThrowsException() {
        Appointment invalidTimeAppt = new Appointment(
                3L, 101L, 201L, "Tire Rotation",
                LocalDate.now().plusDays(1),
                LocalTime.of(14, 0), LocalTime.of(13, 0), // startTime > endTime
                "Bay-2", 301L, AppointmentStatus.PENDING, "Check tires"
        );

        assertThrows(InvalidAppointmentException.class, () -> appointmentService.createAppointment(invalidTimeAppt));
    }

    @Test
    void testCancelAppointment() {
        when(appointmentRepository.findById(1L)).thenReturn(Optional.of(appointment1));
        when(appointmentRepository.save(any(Appointment.class))).thenReturn(appointment1);

        appointmentService.cancelAppointment(1L);

        assertEquals(AppointmentStatus.CANCELLED, appointment1.getStatus());
        verify(appointmentRepository, times(1)).save(appointment1);
    }
}
