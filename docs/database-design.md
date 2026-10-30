# Database Design Document

## MySQL Relational Schema Overview

```
 [users]
   id (PK)
   email (UQ)
   role

 [vehicles] <-------- [users] (customerId)
   id (PK)
   customer_id (FK)
   registration_number (UQ)

 [appointments] <---- [vehicles] (vehicleId)
   id (PK)
   customer_id
   vehicle_id
   service_bay
   service_date
   start_time
   end_time

 [service_records] <-- [appointments] (appointmentId)
   id (PK)
   vehicle_id
   appointment_id
   technician_id

 [invoices] <-------- [service_records] (serviceRecordId)
   id (PK)
   invoice_number (UQ)
   customer_id
   appointment_id
   total_amount
```

## Performance Indexes
- `appointments`: `service_date`, `service_bay`, `technician_id`, `customer_id`
- `service_records`: `vehicle_id`, `appointment_id`
- `invoices`: `invoice_number`, `customer_id`, `appointment_id`
