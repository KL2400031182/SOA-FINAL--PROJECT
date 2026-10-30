package com.precisionauto.booking.dto;

import java.time.LocalDate;

public class CreateRecordRequest {
    private Long vehicleId;
    private Long appointmentId;
    private Long technicianId;
    private LocalDate serviceDate;
    private Integer mileage;
    private String serviceType;
    private String description;
    private String partsUsed;
    private Double laborHours;
    private String technicianNotes;
    private String status;

    public CreateRecordRequest() {
    }

    public CreateRecordRequest(Long vehicleId, Long appointmentId, Long technicianId, LocalDate serviceDate, Integer mileage, String serviceType, String description, String partsUsed, Double laborHours, String technicianNotes, String status) {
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
