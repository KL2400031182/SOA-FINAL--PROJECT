
package com.precisionauto.billing.service;

import com.precisionauto.billing.dto.PaymentProcessRequest;
import com.precisionauto.billing.entity.Invoice;
import com.precisionauto.billing.entity.PaymentReceipt;
import com.precisionauto.billing.entity.PaymentReceiptStatus;
import com.precisionauto.billing.entity.PaymentStatus;
import com.precisionauto.billing.exception.InvalidBillingException;
import com.precisionauto.billing.exception.ResourceNotFoundException;
import com.precisionauto.billing.repository.InvoiceRepository;
import com.precisionauto.billing.repository.PaymentReceiptRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class PaymentServiceImpl implements PaymentService {

    private final PaymentReceiptRepository paymentReceiptRepository;
    private final InvoiceRepository invoiceRepository;

    public PaymentServiceImpl(PaymentReceiptRepository paymentReceiptRepository, InvoiceRepository invoiceRepository) {
        this.paymentReceiptRepository = paymentReceiptRepository;
        this.invoiceRepository = invoiceRepository;
    }

    @Override
    public PaymentReceipt processPayment(PaymentProcessRequest request) {
        if (request == null || request.getInvoiceId() == null) {
            throw new InvalidBillingException("Invoice ID is required for payment processing.");
        }

        Invoice invoice = invoiceRepository.findById(request.getInvoiceId())
                .orElseThrow(
                        () -> new ResourceNotFoundException("Invoice not found with ID: " + request.getInvoiceId()));

        Double amount = request.getAmount() != null && request.getAmount() > 0
                ? request.getAmount()
                : invoice.getTotalAmount();

        if (amount == null || amount <= 0) {
            throw new InvalidBillingException("Payment amount must be greater than zero.");
        }

        Long customerId = request.getCustomerId() != null ? request.getCustomerId() : invoice.getCustomerId();
        String method = (request.getPaymentMethod() != null && !request.getPaymentMethod().trim().isEmpty())
                ? request.getPaymentMethod().trim().toUpperCase()
                : "CARD";

        String txnId = (request.getTransactionId() != null && !request.getTransactionId().trim().isEmpty())
                ? request.getTransactionId().trim()
                : "TXN-" + System.currentTimeMillis() + "-"
                        + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        String receiptNumber = "RCP-" + System.currentTimeMillis() + "-"
                + UUID.randomUUID().toString().substring(0, 5).toUpperCase();

        LocalDateTime paymentDate = LocalDateTime.now();

        PaymentReceipt receipt = new PaymentReceipt();
        receipt.setReceiptNumber(receiptNumber);
        receipt.setTransactionId(txnId);
        receipt.setInvoiceId(invoice.getId());
        receipt.setInvoiceNumber(invoice.getInvoiceNumber());
        receipt.setCustomerId(customerId);
        receipt.setAmount(amount);
        receipt.setPaymentMethod(method);
        receipt.setPaymentStatus(PaymentReceiptStatus.SUCCESS);
        receipt.setPaymentDate(paymentDate);
        receipt.setPayerName(request.getPayerName());
        receipt.setPayerEmail(request.getPayerEmail());
        receipt.setNotes(request.getNotes() != null ? request.getNotes()
                : "Payment processed successfully for invoice " + invoice.getInvoiceNumber());

        // Update the Invoice payment status to PAID
        invoice.setPaymentStatus(PaymentStatus.PAID);
        invoiceRepository.save(invoice);

        return paymentReceiptRepository.save(receipt);
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentReceipt getReceiptById(Long id) {
        return paymentReceiptRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment receipt not found with ID: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentReceipt getReceiptByNumber(String receiptNumber) {
        return paymentReceiptRepository.findByReceiptNumber(receiptNumber)
                .orElseThrow(
                        () -> new ResourceNotFoundException("Payment receipt not found with number: " + receiptNumber));
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentReceipt getReceiptByTransactionId(String transactionId) {
        return paymentReceiptRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Payment receipt not found with transaction ID: " + transactionId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentReceipt> getAllReceipts() {
        return paymentReceiptRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentReceipt> getReceiptsByCustomerId(Long customerId) {
        return paymentReceiptRepository.findByCustomerIdOrderByPaymentDateDesc(customerId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentReceipt> getReceiptsByInvoiceId(Long invoiceId) {
        return paymentReceiptRepository.findByInvoiceId(invoiceId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentReceipt> getReceiptsByStatus(PaymentReceiptStatus status) {
        return paymentReceiptRepository.findByPaymentStatus(status);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentReceipt> getReceiptsByDateRange(LocalDateTime start, LocalDateTime end) {
        return paymentReceiptRepository.findByPaymentDateBetween(start, end);
    }

    @Override
    public PaymentReceipt updateReceiptStatus(Long id, PaymentReceiptStatus newStatus, String notes) {
        PaymentReceipt receipt = getReceiptById(id);
        receipt.setPaymentStatus(newStatus);
        if (notes != null && !notes.trim().isEmpty()) {
            String existingNotes = receipt.getNotes() != null ? receipt.getNotes() + " | " : "";
            receipt.setNotes(existingNotes + notes.trim());
        }

        // If refunded or failed, reflect in invoice if appropriate
        if (newStatus == PaymentReceiptStatus.REFUNDED || newStatus == PaymentReceiptStatus.FAILED) {
            Invoice invoice = invoiceRepository.findById(receipt.getInvoiceId()).orElse(null);
            if (invoice != null) {
                invoice.setPaymentStatus(
                        newStatus == PaymentReceiptStatus.REFUNDED ? PaymentStatus.CANCELLED : PaymentStatus.PENDING);
                invoiceRepository.save(invoice);
            }
        }

        return paymentReceiptRepository.save(receipt);
    }
}
