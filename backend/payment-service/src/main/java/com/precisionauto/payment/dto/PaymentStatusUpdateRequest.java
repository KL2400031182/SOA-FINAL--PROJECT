package com.precisionauto.payment.dto;

import com.precisionauto.payment.entity.PaymentReceiptStatus;

public class PaymentStatusUpdateRequest {

    private PaymentReceiptStatus status;
    private String notes;

    public PaymentStatusUpdateRequest() {
    }

    public PaymentStatusUpdateRequest(PaymentReceiptStatus status, String notes) {
        this.status = status;
        this.notes = notes;
    }

    public PaymentReceiptStatus getStatus() {
        return status;
    }

    public void setStatus(PaymentReceiptStatus status) {
        this.status = status;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
