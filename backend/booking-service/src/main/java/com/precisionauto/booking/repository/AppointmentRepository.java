package com.precisionauto.booking.repository;

import com.precisionauto.booking.entity.Appointment;
import com.precisionauto.booking.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByCustomerId(Long customerId);
    List<Appointment> findByTechnicianId(Long technicianId);
    List<Appointment> findByServiceDate(LocalDate serviceDate);
    List<Appointment> findByStatus(AppointmentStatus status);

    @Query("SELECT a FROM Appointment a WHERE a.serviceBay = :serviceBay " +
           "AND a.serviceDate = :serviceDate " +
           "AND a.status <> 'CANCELLED' " +
           "AND (:newStart < a.endTime AND :newEnd > a.startTime)")
    List<Appointment> findOverlappingAppointments(
            @Param("serviceBay") String serviceBay,
            @Param("serviceDate") LocalDate serviceDate,
            @Param("newStart") LocalTime newStart,
            @Param("newEnd") LocalTime newEnd
    );

    @Query("SELECT a FROM Appointment a WHERE a.serviceBay = :serviceBay " +
           "AND a.serviceDate = :serviceDate " +
           "AND a.status <> 'CANCELLED' " +
           "AND a.id <> :excludeId " +
           "AND (:newStart < a.endTime AND :newEnd > a.startTime)")
    List<Appointment> findOverlappingAppointmentsExcludingId(
            @Param("serviceBay") String serviceBay,
            @Param("serviceDate") LocalDate serviceDate,
            @Param("newStart") LocalTime newStart,
            @Param("newEnd") LocalTime newEnd,
            @Param("excludeId") Long excludeId
    );
}
