package com.precisionauto.billing.controller;

import com.precisionauto.billing.dto.PaymentProcessRequest;
import com.precisionauto.billing.dto.PaymentStatusUpdateRequest;
import com.precisionauto.billing.entity.PaymentReceipt;
import com.precisionauto.billing.entity.PaymentReceiptStatus;
import com.precisionauto.billing.service.PaymentService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    /**
     * Process a payment, issue a receipt, record date & status, and mark invoice as PAID.
     */
    @PostMapping({"/billing/payments", "/billing/payments/process", "/payments", "/payments/process"})
    public ResponseEntity<PaymentReceipt> processPayment(@RequestBody PaymentProcessRequest request) {
        PaymentReceipt receipt = paymentService.processPayment(request);
        return new ResponseEntity<>(receipt, HttpStatus.CREATED);
    }

    /**
     * Get all receipts or filter by customerId, invoiceId, or status.
     */
    @GetMapping({"/billing/payments/receipts", "/payments/receipts", "/billing/payments", "/payments"})
    public ResponseEntity<List<PaymentReceipt>> getReceipts(
            @RequestParam(value = "customerId", required = false) Long customerId,
            @RequestParam(value = "invoiceId", required = false) Long invoiceId,
            @RequestParam(value = "status", required = false) PaymentReceiptStatus status,
            @RequestParam(value = "startDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(value = "endDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        if (customerId != null) {
            return ResponseEntity.ok(paymentService.getReceiptsByCustomerId(customerId));
        }
        if (invoiceId != null) {
            return ResponseEntity.ok(paymentService.getReceiptsByInvoiceId(invoiceId));
        }
        if (status != null) {
            return ResponseEntity.ok(paymentService.getReceiptsByStatus(status));
        }
        if (startDate != null && endDate != null) {
            LocalDateTime start = startDate.atStartOfDay();
            LocalDateTime end = endDate.atTime(LocalTime.MAX);
            return ResponseEntity.ok(paymentService.getReceiptsByDateRange(start, end));
        }
        return ResponseEntity.ok(paymentService.getAllReceipts());
    }

    /**
     * Get receipt by unique receipt number.
     */
    @GetMapping({"/billing/payments/receipts/{receiptNumber}", "/payments/receipts/{receiptNumber}"})
    public ResponseEntity<PaymentReceipt> getReceiptByNumber(@PathVariable("receiptNumber") String receiptNumber) {
        return ResponseEntity.ok(paymentService.getReceiptByNumber(receiptNumber));
    }

    /**
     * Get receipt by ID.
     */
    @GetMapping({"/billing/payments/receipts/id/{id}", "/payments/receipts/id/{id}"})
    public ResponseEntity<PaymentReceipt> getReceiptById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(paymentService.getReceiptById(id));
    }

    /**
     * Get all receipts for a customer.
     */
    @GetMapping({"/billing/payments/customer/{customerId}", "/payments/customer/{customerId}"})
    public ResponseEntity<List<PaymentReceipt>> getReceiptsByCustomer(@PathVariable("customerId") Long customerId) {
        return ResponseEntity.ok(paymentService.getReceiptsByCustomerId(customerId));
    }

    /**
     * Get all receipts for an invoice.
     */
    @GetMapping({"/billing/payments/invoice/{invoiceId}", "/payments/invoice/{invoiceId}"})
    public ResponseEntity<List<PaymentReceipt>> getReceiptsByInvoice(@PathVariable("invoiceId") Long invoiceId) {
        return ResponseEntity.ok(paymentService.getReceiptsByInvoiceId(invoiceId));
    }

    /**
     * Update receipt payment status (e.g. SUCCESS, FAILED, REFUNDED).
     */
    @PutMapping({"/billing/payments/{id}/status", "/payments/{id}/status"})
    public ResponseEntity<PaymentReceipt> updatePaymentStatus(
            @PathVariable("id") Long id,
            @RequestBody(required = false) PaymentStatusUpdateRequest body,
            @RequestParam(value = "status", required = false) PaymentReceiptStatus paramStatus,
            @RequestParam(value = "notes", required = false) String paramNotes
    ) {
        PaymentReceiptStatus status = (body != null && body.getStatus() != null) ? body.getStatus() : paramStatus;
        String notes = (body != null && body.getNotes() != null) ? body.getNotes() : paramNotes;

        if (status == null) {
            return ResponseEntity.badRequest().build();
        }

        return ResponseEntity.ok(paymentService.updateReceiptStatus(id, status, notes));
    }

    /**
     * Get all possible payment states.
     */
    @GetMapping({"/billing/payments/statuses", "/payments/statuses"})
    public ResponseEntity<PaymentReceiptStatus[]> getPaymentStatuses() {
        return ResponseEntity.ok(PaymentReceiptStatus.values());
    }
}
