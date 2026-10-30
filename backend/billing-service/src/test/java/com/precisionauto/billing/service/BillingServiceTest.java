package com.precisionauto.billing.service;

import com.precisionauto.billing.entity.Invoice;
import com.precisionauto.billing.entity.PaymentStatus;
import com.precisionauto.billing.exception.InvalidBillingException;
import com.precisionauto.billing.repository.InvoiceRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class BillingServiceTest {

    @Mock
    private InvoiceRepository invoiceRepository;

    @InjectMocks
    private InvoiceServiceImpl invoiceService;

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
    void testCreateInvoiceCalculatesDynamicTotalsCorrectly() {
        Invoice invoiceToCreate = new Invoice();
        invoiceToCreate.setCustomerId(101L);
        invoiceToCreate.setLaborCost(100.0);
        invoiceToCreate.setPartsCost(100.0);
        invoiceToCreate.setServiceCharge(50.0);
        invoiceToCreate.setDiscount(10.0);

        when(invoiceRepository.save(any(Invoice.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Invoice created = invoiceService.createInvoice(invoiceToCreate);

        assertNotNull(created);

        // Subtotal = 100 + 100 + 50 = 250. Tax = 250 * 0.18 = 45. Total = 250 + 45 - 10 = 285.
        assertEquals(45.0, created.getTax());
        assertEquals(285.0, created.getTotalAmount());
        assertNotNull(created.getInvoiceNumber());
        assertEquals(PaymentStatus.PENDING, created.getPaymentStatus());
    }

    @Test
    void testNegativeCostsThrowsInvalidBillingException() {
        Invoice invalidInvoice = new Invoice();
        invalidInvoice.setLaborCost(-50.0);

        assertThrows(InvalidBillingException.class, () -> invoiceService.createInvoice(invalidInvoice));
    }

    @Test
    void testUpdatePaymentStatus() {
        when(invoiceRepository.findById(1L)).thenReturn(Optional.of(sampleInvoice));
        when(invoiceRepository.save(any(Invoice.class))).thenReturn(sampleInvoice);

        Invoice updated = invoiceService.updatePaymentStatus(1L, PaymentStatus.PAID);

        assertEquals(PaymentStatus.PAID, updated.getPaymentStatus());
    }
}
