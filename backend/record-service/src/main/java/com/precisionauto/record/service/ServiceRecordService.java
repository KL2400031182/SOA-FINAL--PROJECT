package com.precisionauto.record.service;

import com.precisionauto.record.entity.ServiceRecord;
import java.util.List;

public interface ServiceRecordService {
    ServiceRecord createRecord(ServiceRecord record);
    ServiceRecord getRecordById(Long id);
    List<ServiceRecord> getAllRecords();
    List<ServiceRecord> getRecordsByVehicleId(Long vehicleId);
    ServiceRecord updateRecord(Long id, ServiceRecord record);
    void deleteRecord(Long id);
}
