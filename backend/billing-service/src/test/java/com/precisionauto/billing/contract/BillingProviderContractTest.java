package com.precisionauto.billing.contract;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Provider Contract Test for Billing Service (/internal/billing/invoices).
 * Verifies that BillingService fulfills the exact contract expected by RecordService.
 */
@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:billing_contract_db;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
        "eureka.client.enabled=false"
})
class BillingProviderContractTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void testProviderAcceptsRecordServiceInvoiceContract() throws Exception {
        String recordConsumerPayload = """
                {
                  "invoiceNumber": "INV-CTR-9001",
                  "customerId": 5,
                  "vehicleId": 9,
                  "appointmentId": 101,
                  "invoiceDate": "2026-12-12",
                  "laborCost": 1500.0,
                  "partsCost": 999.0,
                  "serviceCharge": 250.0,
                  "tax": 494.82,
                  "discount": 0.0,
                  "totalAmount": 3243.82,
                  "paymentStatus": "PENDING"
                }
                """;

        mockMvc.perform(post("/internal/billing/invoices")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(recordConsumerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.invoiceNumber").value("INV-CTR-9001"))
                .andExpect(jsonPath("$.paymentStatus").value("PENDING"))
                .andExpect(jsonPath("$.totalAmount").value(3243.82));
    }
}
