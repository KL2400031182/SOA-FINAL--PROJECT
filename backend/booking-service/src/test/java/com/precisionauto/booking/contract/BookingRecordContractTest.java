package com.precisionauto.booking.contract;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.precisionauto.booking.dto.CreateRecordRequest;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Consumer-side Contract Test for BookingService -> RecordService (/internal/records).
 * Verifies that CreateRecordRequest serializes to the exact JSON schema expected by RecordService.
 */
class BookingRecordContractTest {

    private final ObjectMapper objectMapper = new ObjectMapper()
            .findAndRegisterModules()
            .disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

    @Test
    void testCreateRecordRequestMatchesProviderContract() throws Exception {
        CreateRecordRequest req = new CreateRecordRequest(
                9L,
                28L,
                2L,
                LocalDate.of(2026, 12, 12),
                15000,
                "Full Petrol Service",
                "Service completed",
                "Oil Filter, Engine Oil",
                2.5,
                "All checks passed",
                "COMPLETED"
        );

        String json = objectMapper.writeValueAsString(req);
        JsonNode node = objectMapper.readTree(json);

        assertEquals(9L, node.get("vehicleId").asLong());
        assertEquals(28L, node.get("appointmentId").asLong());
        assertEquals(2L, node.get("technicianId").asLong());
        assertEquals("2026-12-12", node.get("serviceDate").asText());
        assertEquals("Full Petrol Service", node.get("serviceType").asText());
        assertEquals("COMPLETED", node.get("status").asText());
        assertTrue(node.has("partsUsed"));
        assertTrue(node.has("laborHours"));
    }
}
