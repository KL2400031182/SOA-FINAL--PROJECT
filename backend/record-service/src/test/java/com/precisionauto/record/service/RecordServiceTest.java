package com.precisionauto.record.service;

import com.precisionauto.record.client.BillingServiceFeignClient;
import com.precisionauto.record.entity.ServiceRecord;
import com.precisionauto.record.repository.ServiceRecordRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class RecordServiceTest {

    @Mock
    private ServiceRecordRepository recordRepository;

    @Mock
    private BillingServiceFeignClient billingServiceFeignClient;

    @InjectMocks
    private ServiceRecordServiceImpl recordService;

    private ServiceRecord record;

    @BeforeEach
    void setUp() {
        record = new ServiceRecord(
                1L, 201L, 1L, 301L,
                LocalDate.now(), 45000, "Full Service",
                "Replaced oil and air filter", "Oil Filter, 5W30 Synthetic Oil",
                2.0, "All checks completed", "COMPLETED"
        );
    }

    @Test
    void testCreateRecord() {
        when(recordRepository.save(any(ServiceRecord.class))).thenReturn(record);

        ServiceRecord created = recordService.createRecord(record);

        assertNotNull(created);
        assertEquals(201L, created.getVehicleId());
        verify(recordRepository, times(1)).save(any(ServiceRecord.class));
    }

    @Test
    void testGetRecordsByVehicleId() {
        when(recordRepository.findByVehicleId(201L)).thenReturn(List.of(record));

        List<ServiceRecord> list = recordService.getRecordsByVehicleId(201L);

        assertFalse(list.isEmpty());
        assertEquals(1, list.size());
    }

    @Test
    void testUpdateRecord() {
        when(recordRepository.findById(1L)).thenReturn(Optional.of(record));
        when(recordRepository.save(any(ServiceRecord.class))).thenReturn(record);

        ServiceRecord details = new ServiceRecord();
        details.setMileage(50000);
        details.setServiceType("Full Service");
        details.setDescription("Updated description");
        details.setPartsUsed("Brake Pads");
        details.setLaborHours(3.0);
        details.setTechnicianNotes("Notes");
        details.setStatus("COMPLETED");

        ServiceRecord updated = recordService.updateRecord(1L, details);

        assertNotNull(updated);
        assertEquals(50000, updated.getMileage());
    }
}
