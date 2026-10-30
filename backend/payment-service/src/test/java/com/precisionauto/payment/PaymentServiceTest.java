package com.precisionauto.payment;

import com.precisionauto.payment.dto.PaymentProcessRequest;
import com.precisionauto.payment.entity.PaymentReceipt;
import com.precisionauto.payment.entity.PaymentReceiptStatus;
import com.precisionauto.payment.repository.PaymentReceiptRepository;
import com.precisionauto.payment.service.PaymentServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class PaymentServiceTest {

    @Mock
    private PaymentReceiptRepository paymentReceiptRepository;

    @InjectMocks
    private PaymentServiceImpl paymentService;

    @Test
    void testProcessPaymentGeneratesReceiptWithStatusAndDate() {
        PaymentProcessRequest request = new PaymentProcessRequest();
        request.setInvoiceId(10L);
        request.setInvoiceNumber("INV-2026-001");
        request.setCustomerId(5L);
        request.setAmount(1500.0);
        request.setPaymentMethod("UPI");
        request.setPayerName("John Customer");
        request.setPayerEmail("customer@precisionauto.com");

        when(paymentReceiptRepository.save(any(PaymentReceipt.class))).thenAnswer(invocation -> {
            PaymentReceipt r = invocation.getArgument(0);
            r.setId(1L);
            return r;
        });

        PaymentReceipt receipt = paymentService.processPayment(request);

        assertNotNull(receipt);
        assertEquals(1L, receipt.getId());
        assertEquals("INV-2026-001", receipt.getInvoiceNumber());
        assertEquals(1500.0, receipt.getAmount());
        assertEquals("UPI", receipt.getPaymentMethod());
        assertEquals(PaymentReceiptStatus.SUCCESS, receipt.getPaymentStatus());
        assertNotNull(receipt.getPaymentDate());
        assertNotNull(receipt.getReceiptNumber());
        assertTrue(receipt.getReceiptNumber().startsWith("RCP-"));
    }

    @Test
    void testGetReceiptByNumber() {
        PaymentReceipt receipt = new PaymentReceipt();
        receipt.setId(2L);
        receipt.setReceiptNumber("RCP-TEST-999");
        receipt.setPaymentStatus(PaymentReceiptStatus.SUCCESS);
        receipt.setPaymentDate(LocalDateTime.now());

        when(paymentReceiptRepository.findByReceiptNumber("RCP-TEST-999")).thenReturn(Optional.of(receipt));

        PaymentReceipt found = paymentService.getReceiptByNumber("RCP-TEST-999");
        assertNotNull(found);
        assertEquals("RCP-TEST-999", found.getReceiptNumber());
    }
}
