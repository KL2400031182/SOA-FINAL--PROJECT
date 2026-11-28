package com.precisionauto.record.contract;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.precisionauto.record.dto.CreateInvoiceRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Provider & Consumer Contract Test for Record Service:
 * 1) Verifies /internal/records accepts BookingService's exact JSON contract.
 * 2) Verifies CreateInvoiceRequest matches BillingService's exact JSON contract.
 */
@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:record_contract_db;DB_CLOSE_DELAY=-1",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.database-platform=org.hibernate.dialect.H2Dialect",
        "eureka.client.enabled=false"
})
class RecordContractTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void testProviderAcceptsBookingServiceInternalRecordContract() throws Exception {
        String bookingConsumerPayload = """
                {
                  "vehicleId": 9,
                  "appointmentId": 101,
                  "technicianId": 2,
                  "serviceDate": "2026-12-12",
                  "mileage": 15000,
                  "serviceType": "Full Petrol Service",
                  "description": "Service completed for appointment #101",
                  "partsUsed": "Oil Filter, Engine Oil",
                  "laborHours": 2.5,
                  "technicianNotes": "Completed cleanly",
                  "status": "COMPLETED"
                }
                """;

        mockMvc.perform(post("/internal/records")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bookingConsumerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.vehicleId").value(9))
                .andExpect(jsonPath("$.appointmentId").value(101))
                .andExpect(jsonPath("$.status").value("COMPLETED"));
    }

    @Test
    void testConsumerCreateInvoiceRequestContract() throws Exception {
        CreateInvoiceRequest req = new CreateInvoiceRequest(
                5L,
                9L,
                101L,
                55L,
                LocalDate.of(2026, 12, 12),
                1500.0,
                999.0,
                250.0,
                494.82,
                0.0
        );

        String json = objectMapper.writeValueAsString(req);
        JsonNode node = objectMapper.readTree(json);

        assertEquals(5L, node.get("customerId").asLong());
        assertEquals(9L, node.get("vehicleId").asLong());
        assertEquals(101L, node.get("appointmentId").asLong());
        assertEquals(55L, node.get("serviceRecordId").asLong());
        assertTrue(node.has("laborCost"));
        assertTrue(node.has("partsCost"));
        assertTrue(node.has("tax"));
    }
}
