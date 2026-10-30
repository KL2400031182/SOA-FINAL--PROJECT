package com.precisionauto.billing.controller;

import com.precisionauto.billing.entity.Invoice;
import com.precisionauto.billing.entity.PaymentStatus;
import com.precisionauto.billing.service.InvoiceService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping
public class BillingController {

    private final InvoiceService invoiceService;

    public BillingController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @PostMapping("/billing/invoices")
    public ResponseEntity<Invoice> createInvoice(@RequestBody Invoice invoice) {
        Invoice created = invoiceService.createInvoice(invoice);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PostMapping("/internal/billing/invoices")
    public ResponseEntity<Invoice> createInvoiceInternal(@RequestBody Invoice invoice) {
        Invoice created = invoiceService.createInvoice(invoice);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @GetMapping("/billing/invoices/{id}")
    public ResponseEntity<Invoice> getInvoiceById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(invoiceService.getInvoiceById(id));
    }

    @GetMapping("/billing/invoices")
    public ResponseEntity<List<Invoice>> getAllInvoices() {
        return ResponseEntity.ok(invoiceService.getAllInvoices());
    }

    @GetMapping("/billing/invoices/customer/{customerId}")
    public ResponseEntity<List<Invoice>> getInvoicesByCustomer(@PathVariable("customerId") Long customerId) {
        return ResponseEntity.ok(invoiceService.getInvoicesByCustomerId(customerId));
    }

    @GetMapping("/billing/invoices/appointment/{appointmentId}")
    public ResponseEntity<Invoice> getInvoiceByAppointment(@PathVariable("appointmentId") Long appointmentId) {
        return ResponseEntity.ok(invoiceService.getInvoiceByAppointmentId(appointmentId));
    }

    @PutMapping("/billing/invoices/{id}/payment")
    public ResponseEntity<Invoice> updatePaymentStatus(
            @PathVariable("id") Long id,
            @RequestParam("status") PaymentStatus status) {
        return ResponseEntity.ok(invoiceService.updatePaymentStatus(id, status));
    }

    @DeleteMapping("/billing/invoices/{id}")
    public ResponseEntity<Void> deleteInvoice(@PathVariable("id") Long id) {
        invoiceService.deleteInvoice(id);
        return ResponseEntity.noContent().build();
    }
}
