package com.precisionauto.billing.service;

import com.precisionauto.billing.entity.Invoice;
import com.precisionauto.billing.entity.PaymentStatus;
import com.precisionauto.billing.exception.InvalidBillingException;
import com.precisionauto.billing.exception.ResourceNotFoundException;
import com.precisionauto.billing.repository.InvoiceRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class InvoiceServiceImpl implements InvoiceService {

    private final InvoiceRepository invoiceRepository;

    public InvoiceServiceImpl(InvoiceRepository invoiceRepository) {
        this.invoiceRepository = invoiceRepository;
    }

    @Override
    public Invoice createInvoice(Invoice invoice) {
        double labor = invoice.getLaborCost() != null ? invoice.getLaborCost() : 0.0;
        double parts = invoice.getPartsCost() != null ? invoice.getPartsCost() : 0.0;
        double charge = invoice.getServiceCharge() != null ? invoice.getServiceCharge() : 0.0;
        double discount = invoice.getDiscount() != null ? invoice.getDiscount() : 0.0;

        if (labor < 0 || parts < 0 || charge < 0 || discount < 0) {
            throw new InvalidBillingException("Cost values cannot be negative.");
        }

        double subtotal = labor + parts + charge;
        double tax = invoice.getTax() != null && invoice.getTax() > 0 ? invoice.getTax() : subtotal * 0.18;
        double total = subtotal + tax - discount;

        invoice.setLaborCost(labor);
        invoice.setPartsCost(parts);
        invoice.setServiceCharge(charge);
        invoice.setTax(tax);
        invoice.setDiscount(discount);
        invoice.setTotalAmount(Math.max(0.0, total));

        if (invoice.getInvoiceDate() == null) {
            invoice.setInvoiceDate(LocalDate.now());
        }
        if (invoice.getPaymentStatus() == null) {
            invoice.setPaymentStatus(PaymentStatus.PENDING);
        }
        if (invoice.getInvoiceNumber() == null || invoice.getInvoiceNumber().trim().isEmpty()) {
            invoice.setInvoiceNumber("INV-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase());
        }

        return invoiceRepository.save(invoice);
    }

    @Override
    public Invoice getInvoiceById(Long id) {
        return invoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found with ID: " + id));
    }

    @Override
    public Invoice getInvoiceByNumber(String invoiceNumber) {
        return invoiceRepository.findByInvoiceNumber(invoiceNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found with number: " + invoiceNumber));
    }

    @Override
    public List<Invoice> getAllInvoices() {
        return invoiceRepository.findAll();
    }

    @Override
    public List<Invoice> getInvoicesByCustomerId(Long customerId) {
        return invoiceRepository.findByCustomerId(customerId);
    }

    @Override
    public Invoice getInvoiceByAppointmentId(Long appointmentId) {
        return invoiceRepository.findFirstByAppointmentIdOrderByIdDesc(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice not found for appointment ID: " + appointmentId));
    }

    @Override
    public Invoice updatePaymentStatus(Long id, PaymentStatus status) {
        Invoice invoice = getInvoiceById(id);
        invoice.setPaymentStatus(status);
        return invoiceRepository.save(invoice);
    }

    @Override
    public void deleteInvoice(Long id) {
        if (!invoiceRepository.existsById(id)) {
            throw new ResourceNotFoundException("Invoice not found with ID: " + id);
        }
        invoiceRepository.deleteById(id);
    }
}
