package com.precisionauto.billing.service;

import com.precisionauto.billing.entity.Invoice;
import com.precisionauto.billing.entity.PaymentStatus;

import java.util.List;

public interface InvoiceService {
    Invoice createInvoice(Invoice invoice);
    Invoice getInvoiceById(Long id);
    Invoice getInvoiceByNumber(String invoiceNumber);
    List<Invoice> getAllInvoices();
    List<Invoice> getInvoicesByCustomerId(Long customerId);
    Invoice getInvoiceByAppointmentId(Long appointmentId);
    Invoice updatePaymentStatus(Long id, PaymentStatus status);
    void deleteInvoice(Long id);
}
