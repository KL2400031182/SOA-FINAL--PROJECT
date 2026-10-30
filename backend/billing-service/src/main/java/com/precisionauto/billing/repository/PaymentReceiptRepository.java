package com.precisionauto.billing.repository;

import com.precisionauto.billing.entity.PaymentReceipt;
import com.precisionauto.billing.entity.PaymentReceiptStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentReceiptRepository extends JpaRepository<PaymentReceipt, Long> {

    Optional<PaymentReceipt> findByReceiptNumber(String receiptNumber);

    Optional<PaymentReceipt> findByTransactionId(String transactionId);

    List<PaymentReceipt> findByInvoiceId(Long invoiceId);

    List<PaymentReceipt> findByCustomerId(Long customerId);

    List<PaymentReceipt> findByCustomerIdOrderByPaymentDateDesc(Long customerId);

    List<PaymentReceipt> findByPaymentStatus(PaymentReceiptStatus paymentStatus);

    List<PaymentReceipt> findByPaymentDateBetween(LocalDateTime start, LocalDateTime end);

    boolean existsByReceiptNumber(String receiptNumber);
}
