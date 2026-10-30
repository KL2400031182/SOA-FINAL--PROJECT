package com.precisionauto.payment.service;

import com.precisionauto.payment.dto.PaymentProcessRequest;
import com.precisionauto.payment.entity.PaymentReceipt;
import com.precisionauto.payment.entity.PaymentReceiptStatus;
import com.precisionauto.payment.repository.PaymentReceiptRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class PaymentServiceImpl implements PaymentService {

    private final PaymentReceiptRepository paymentReceiptRepository;

    public PaymentServiceImpl(PaymentReceiptRepository paymentReceiptRepository) {
        this.paymentReceiptRepository = paymentReceiptRepository;
    }

    @Override
    public PaymentReceipt processPayment(PaymentProcessRequest request) {
        if (request == null || request.getInvoiceId() == null) {
            throw new IllegalArgumentException("Invoice ID is required for payment processing.");
        }

        Double amount = (request.getAmount() != null && request.getAmount() > 0)
                ? request.getAmount()
                : 0.0;

        String method = (request.getPaymentMethod() != null && !request.getPaymentMethod().trim().isEmpty())
                ? request.getPaymentMethod().trim().toUpperCase()
                : "CARD";

        String txnId = (request.getTransactionId() != null && !request.getTransactionId().trim().isEmpty())
                ? request.getTransactionId().trim()
                : "TXN-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        String receiptNumber = "RCP-" + System.currentTimeMillis() + "-" + UUID.randomUUID().toString().substring(0, 5).toUpperCase();

        LocalDateTime paymentDate = LocalDateTime.now();

        PaymentReceipt receipt = new PaymentReceipt();
        receipt.setReceiptNumber(receiptNumber);
        receipt.setTransactionId(txnId);
        receipt.setInvoiceId(request.getInvoiceId());
        receipt.setInvoiceNumber(request.getInvoiceNumber() != null ? request.getInvoiceNumber() : "INV-" + request.getInvoiceId());
        receipt.setCustomerId(request.getCustomerId() != null ? request.getCustomerId() : 0L);
        receipt.setAmount(amount);
        receipt.setPaymentMethod(method);
        receipt.setPaymentStatus(PaymentReceiptStatus.SUCCESS);
        receipt.setPaymentDate(paymentDate);
        receipt.setPayerName(request.getPayerName());
        receipt.setPayerEmail(request.getPayerEmail());
        receipt.setNotes(request.getNotes() != null ? request.getNotes() : "Payment processed successfully");

        return paymentReceiptRepository.save(receipt);
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentReceipt getReceiptById(Long id) {
        return paymentReceiptRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment receipt not found with ID: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentReceipt getReceiptByNumber(String receiptNumber) {
        return paymentReceiptRepository.findByReceiptNumber(receiptNumber)
                .orElseThrow(() -> new RuntimeException("Payment receipt not found with number: " + receiptNumber));
    }

    @Override
    @Transactional(readOnly = true)
    public PaymentReceipt getReceiptByTransactionId(String transactionId) {
        return paymentReceiptRepository.findByTransactionId(transactionId)
                .orElseThrow(() -> new RuntimeException("Payment receipt not found with transaction ID: " + transactionId));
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
            String existing = receipt.getNotes() != null ? receipt.getNotes() + " | " : "";
            receipt.setNotes(existing + notes.trim());
        }
        return paymentReceiptRepository.save(receipt);
    }
}
