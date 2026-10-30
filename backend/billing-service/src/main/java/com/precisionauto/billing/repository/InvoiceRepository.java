package com.precisionauto.billing.repository;

import com.precisionauto.billing.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);
    List<Invoice> findByCustomerId(Long customerId);
    Optional<Invoice> findFirstByAppointmentIdOrderByIdDesc(Long appointmentId);
    List<Invoice> findAllByAppointmentId(Long appointmentId);
    Optional<Invoice> findFirstByServiceRecordIdOrderByIdDesc(Long serviceRecordId);
    boolean existsByInvoiceNumber(String invoiceNumber);
}
