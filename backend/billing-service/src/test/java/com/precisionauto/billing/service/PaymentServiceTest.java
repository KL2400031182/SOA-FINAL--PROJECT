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
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class PaymentServiceTest {

    @Mock
    private PaymentReceiptRepository paymentReceiptRepository;

    @Mock
    private InvoiceRepository invoiceRepository;

    @InjectMocks
    private PaymentServiceImpl paymentService;

    private Invoice sampleInvoice;

    @BeforeEach
    void setUp() {
        sampleInvoice = new Invoice(
                1L, "INV-1001", 101L, 201L, 1L, 1L,
                LocalDate.now(), 100.0, 100.0, 50.0,
                45.0, 10.0, 285.0, PaymentStatus.PENDING
        );
    }

    @Test
    void testProcessPaymentSuccessful() {
        PaymentProcessRequest request = new PaymentProcessRequest();
        request.setInvoiceId(1L);
        request.setPaymentMethod("CARD");
        request.setPayerName("John Doe");
        request.setPayerEmail("john@example.com");

        when(invoiceRepository.findById(1L)).thenReturn(Optional.of(sampleInvoice));
        when(invoiceRepository.save(any(Invoice.class))).thenAnswer(inv -> inv.getArgument(0));
        when(paymentReceiptRepository.save(any(PaymentReceipt.class))).thenAnswer(inv -> {
            PaymentReceipt r = inv.getArgument(0);
            r.setId(10L);
            return r;
        });

        PaymentReceipt receipt = paymentService.processPayment(request);

        assertNotNull(receipt);
        assertEquals(10L, receipt.getId());
        assertEquals("INV-1001", receipt.getInvoiceNumber());
        assertEquals(1L, receipt.getInvoiceId());
        assertEquals(101L, receipt.getCustomerId());
        assertEquals(285.0, receipt.getAmount());
        assertEquals("CARD", receipt.getPaymentMethod());
        assertEquals(PaymentReceiptStatus.SUCCESS, receipt.getPaymentStatus());
        assertNotNull(receipt.getPaymentDate());
        assertNotNull(receipt.getReceiptNumber());
        assertTrue(receipt.getReceiptNumber().startsWith("RCP-"));
        assertNotNull(receipt.getTransactionId());
        assertEquals("John Doe", receipt.getPayerName());

        // Verify that invoice was marked as PAID
        assertEquals(PaymentStatus.PAID, sampleInvoice.getPaymentStatus());
        verify(invoiceRepository, times(1)).save(sampleInvoice);
        verify(paymentReceiptRepository, times(1)).save(any(PaymentReceipt.class));
    }

    @Test
    void testProcessPaymentWithNonExistentInvoiceThrowsException() {
        PaymentProcessRequest request = new PaymentProcessRequest();
        request.setInvoiceId(999L);

        when(invoiceRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> paymentService.processPayment(request));
    }

    @Test
    void testProcessPaymentWithNullInvoiceIdThrowsException() {
        PaymentProcessRequest request = new PaymentProcessRequest();

        assertThrows(InvalidBillingException.class, () -> paymentService.processPayment(request));
    }

    @Test
    void testGetReceiptByNumber() {
        PaymentReceipt receipt = new PaymentReceipt();
        receipt.setId(1L);
        receipt.setReceiptNumber("RCP-TEST-1234");
        receipt.setPaymentStatus(PaymentReceiptStatus.SUCCESS);
        receipt.setPaymentDate(LocalDateTime.now());

        when(paymentReceiptRepository.findByReceiptNumber("RCP-TEST-1234")).thenReturn(Optional.of(receipt));

        PaymentReceipt found = paymentService.getReceiptByNumber("RCP-TEST-1234");
        assertNotNull(found);
        assertEquals("RCP-TEST-1234", found.getReceiptNumber());
    }

    @Test
    void testGetReceiptsByCustomerId() {
        PaymentReceipt receipt1 = new PaymentReceipt();
        receipt1.setCustomerId(101L);
        receipt1.setPaymentStatus(PaymentReceiptStatus.SUCCESS);

        when(paymentReceiptRepository.findByCustomerIdOrderByPaymentDateDesc(101L)).thenReturn(List.of(receipt1));

        List<PaymentReceipt> receipts = paymentService.getReceiptsByCustomerId(101L);
        assertEquals(1, receipts.size());
        assertEquals(101L, receipts.get(0).getCustomerId());
    }

    @Test
    void testUpdateReceiptStatus() {
        PaymentReceipt receipt = new PaymentReceipt();
        receipt.setId(5L);
        receipt.setInvoiceId(1L);
        receipt.setPaymentStatus(PaymentReceiptStatus.SUCCESS);

        when(paymentReceiptRepository.findById(5L)).thenReturn(Optional.of(receipt));
        when(invoiceRepository.findById(1L)).thenReturn(Optional.of(sampleInvoice));
        when(paymentReceiptRepository.save(any(PaymentReceipt.class))).thenAnswer(inv -> inv.getArgument(0));

        PaymentReceipt updated = paymentService.updateReceiptStatus(5L, PaymentReceiptStatus.REFUNDED, "Customer requested refund");

        assertEquals(PaymentReceiptStatus.REFUNDED, updated.getPaymentStatus());
        assertTrue(updated.getNotes().contains("Customer requested refund"));
        assertEquals(PaymentStatus.CANCELLED, sampleInvoice.getPaymentStatus());
    }
}
