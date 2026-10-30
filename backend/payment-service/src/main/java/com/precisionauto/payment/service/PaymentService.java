package com.precisionauto.payment.service;

import com.precisionauto.payment.dto.PaymentProcessRequest;
import com.precisionauto.payment.entity.PaymentReceipt;
import com.precisionauto.payment.entity.PaymentReceiptStatus;

import java.time.LocalDateTime;
import java.util.List;

public interface PaymentService {

    PaymentReceipt processPayment(PaymentProcessRequest request);

    PaymentReceipt getReceiptById(Long id);

    PaymentReceipt getReceiptByNumber(String receiptNumber);

    PaymentReceipt getReceiptByTransactionId(String transactionId);

    List<PaymentReceipt> getAllReceipts();

    List<PaymentReceipt> getReceiptsByCustomerId(Long customerId);

    List<PaymentReceipt> getReceiptsByInvoiceId(Long invoiceId);

    List<PaymentReceipt> getReceiptsByStatus(PaymentReceiptStatus status);

    List<PaymentReceipt> getReceiptsByDateRange(LocalDateTime start, LocalDateTime end);

    PaymentReceipt updateReceiptStatus(Long id, PaymentReceiptStatus newStatus, String notes);
}
