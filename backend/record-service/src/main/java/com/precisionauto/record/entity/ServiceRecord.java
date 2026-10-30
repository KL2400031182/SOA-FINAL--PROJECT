package com.precisionauto.record.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "service_records", indexes = {
        @Index(name = "idx_sr_vehicle", columnList = "vehicleId"),
        @Index(name = "idx_sr_appointment", columnList = "appointmentId")
})
public class ServiceRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long vehicleId;

    private Long appointmentId;

    private Long technicianId;

    @Column(nullable = false)
    private LocalDate serviceDate;

    private Integer mileage;

    @Column(nullable = false)
    private String serviceType;

    @Column(length = 2000)
    private String description;

    @Column(length = 1000)
    private String partsUsed;

    private Double laborHours;

    @Column(length = 2000)
    private String technicianNotes;

    private String status;

    public ServiceRecord() {
    }

    public ServiceRecord(Long id, Long vehicleId, Long appointmentId, Long technicianId, LocalDate serviceDate, Integer mileage, String serviceType, String description, String partsUsed, Double laborHours, String technicianNotes, String status) {
        this.id = id;
        this.vehicleId = vehicleId;
        this.appointmentId = appointmentId;
        this.technicianId = technicianId;
        this.serviceDate = serviceDate;
        this.mileage = mileage;
        this.serviceType = serviceType;
        this.description = description;
        this.partsUsed = partsUsed;
        this.laborHours = laborHours;
        this.technicianNotes = technicianNotes;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getVehicleId() {
        return vehicleId;
    }

    public void setVehicleId(Long vehicleId) {
        this.vehicleId = vehicleId;
    }

    public Long getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
    }

    public Long getTechnicianId() {
        return technicianId;
    }

    public void setTechnicianId(Long technicianId) {
        this.technicianId = technicianId;
    }

    public LocalDate getServiceDate() {
        return serviceDate;
    }

    public void setServiceDate(LocalDate serviceDate) {
        this.serviceDate = serviceDate;
    }

    public Integer getMileage() {
        return mileage;
    }

    public void setMileage(Integer mileage) {
        this.mileage = mileage;
    }

    public String getServiceType() {
        return serviceType;
    }

    public void setServiceType(String serviceType) {
        this.serviceType = serviceType;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getPartsUsed() {
        return partsUsed;
    }

    public void setPartsUsed(String partsUsed) {
        this.partsUsed = partsUsed;
    }

    public Double getLaborHours() {
        return laborHours;
    }

    public void setLaborHours(Double laborHours) {
        this.laborHours = laborHours;
    }

    public String getTechnicianNotes() {
        return technicianNotes;
    }

    public void setTechnicianNotes(String technicianNotes) {
        this.technicianNotes = technicianNotes;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
