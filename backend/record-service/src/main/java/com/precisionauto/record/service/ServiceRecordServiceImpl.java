package com.precisionauto.record.service;

import com.precisionauto.record.client.BillingServiceFeignClient;
import com.precisionauto.record.dto.CreateInvoiceRequest;
import com.precisionauto.record.entity.ServiceRecord;
import com.precisionauto.record.exception.ResourceNotFoundException;
import com.precisionauto.record.repository.ServiceRecordRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ServiceRecordServiceImpl implements ServiceRecordService {

    private static final Logger log = LoggerFactory.getLogger(ServiceRecordServiceImpl.class);

    private final ServiceRecordRepository recordRepository;
    private final BillingServiceFeignClient billingServiceFeignClient;

    public ServiceRecordServiceImpl(ServiceRecordRepository recordRepository,
                                    BillingServiceFeignClient billingServiceFeignClient) {
        this.recordRepository = recordRepository;
        this.billingServiceFeignClient = billingServiceFeignClient;
    }

    @Override
    public ServiceRecord createRecord(ServiceRecord record) {
        if (record.getServiceDate() == null) {
            record.setServiceDate(LocalDate.now());
        }
        if (record.getStatus() == null) {
            record.setStatus("COMPLETED");
        }

        ServiceRecord saved = recordRepository.save(record);

        // Inter-service workflow: Record Service triggers Billing Service
        triggerBillingServiceInvoice(saved);

        return saved;
    }

    @Override
    public ServiceRecord getRecordById(Long id) {
        return recordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Service record not found with ID: " + id));
    }

    @Override
    public List<ServiceRecord> getAllRecords() {
        return recordRepository.findAll();
    }

    @Override
    public List<ServiceRecord> getRecordsByVehicleId(Long vehicleId) {
        return recordRepository.findByVehicleId(vehicleId);
    }

    @Override
    public ServiceRecord updateRecord(Long id, ServiceRecord recordDetails) {
        ServiceRecord existing = getRecordById(id);
        existing.setMileage(recordDetails.getMileage());
        existing.setServiceType(recordDetails.getServiceType());
        existing.setDescription(recordDetails.getDescription());
        existing.setPartsUsed(recordDetails.getPartsUsed());
        existing.setLaborHours(recordDetails.getLaborHours());
        existing.setTechnicianNotes(recordDetails.getTechnicianNotes());
        existing.setStatus(recordDetails.getStatus());

        return recordRepository.save(existing);
    }

    @Override
    public void deleteRecord(Long id) {
        ServiceRecord existing = getRecordById(id);
        recordRepository.delete(existing);
    }

    private void triggerBillingServiceInvoice(ServiceRecord record) {
        try {
            double laborHours = record.getLaborHours() != null ? record.getLaborHours() : 2.0;
            double laborRate = 50.0; // $50/hr
            double laborCost = laborHours * laborRate;
            double partsCost = 120.0;
            double serviceCharge = 30.0;
            double tax = (laborCost + partsCost + serviceCharge) * 0.18; // 18% tax
            double discount = 0.0;

            CreateInvoiceRequest invoiceReq = new CreateInvoiceRequest(
                    1L, // Customer ID default/mapped
                    record.getVehicleId(),
                    record.getAppointmentId(),
                    record.getId(),
                    LocalDate.now(),
                    laborCost,
                    partsCost,
                    serviceCharge,
                    tax,
                    discount
            );
            billingServiceFeignClient.createInvoiceInternal(invoiceReq);
            log.info("Successfully triggered Billing Service for Record ID: {}", record.getId());
        } catch (Exception e) {
            log.error("Failed to notify Billing Service for Record ID {}: {}", record.getId(), e.getMessage());
        }
    }
}
