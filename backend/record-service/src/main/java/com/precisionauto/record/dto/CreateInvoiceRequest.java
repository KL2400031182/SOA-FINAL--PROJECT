package com.precisionauto.record.dto;

import java.time.LocalDate;

public class CreateInvoiceRequest {
    private Long customerId;
    private Long vehicleId;
    private Long appointmentId;
    private Long serviceRecordId;
    private LocalDate invoiceDate;
    private Double laborCost;
    private Double partsCost;
    private Double serviceCharge;
    private Double tax;
    private Double discount;

    public CreateInvoiceRequest() {
    }

    public CreateInvoiceRequest(Long customerId, Long vehicleId, Long appointmentId, Long serviceRecordId, LocalDate invoiceDate, Double laborCost, Double partsCost, Double serviceCharge, Double tax, Double discount) {
        this.customerId = customerId;
        this.vehicleId = vehicleId;
        this.appointmentId = appointmentId;
        this.serviceRecordId = serviceRecordId;
        this.invoiceDate = invoiceDate;
        this.laborCost = laborCost;
        this.partsCost = partsCost;
        this.serviceCharge = serviceCharge;
        this.tax = tax;
        this.discount = discount;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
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

    public Long getServiceRecordId() {
        return serviceRecordId;
    }

    public void setServiceRecordId(Long serviceRecordId) {
        this.serviceRecordId = serviceRecordId;
    }

    public LocalDate getInvoiceDate() {
        return invoiceDate;
    }

    public void setInvoiceDate(LocalDate invoiceDate) {
        this.invoiceDate = invoiceDate;
    }

    public Double getLaborCost() {
        return laborCost;
    }

    public void setLaborCost(Double laborCost) {
        this.laborCost = laborCost;
    }

    public Double getPartsCost() {
        return partsCost;
    }

    public void setPartsCost(Double partsCost) {
        this.partsCost = partsCost;
    }

    public Double getServiceCharge() {
        return serviceCharge;
    }

    public void setServiceCharge(String serviceCharge) {
    }

    public void setServiceCharge(Double serviceCharge) {
        this.serviceCharge = serviceCharge;
    }

    public Double getTax() {
        return tax;
    }

    public void setTax(Double tax) {
        this.tax = tax;
    }

    public Double getDiscount() {
        return discount;
    }

    public void setDiscount(Double discount) {
        this.discount = discount;
    }
}
