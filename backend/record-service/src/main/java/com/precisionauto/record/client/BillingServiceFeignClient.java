package com.precisionauto.record.client;

import com.precisionauto.record.dto.CreateInvoiceRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "billing-service")
public interface BillingServiceFeignClient {

    @PostMapping("/internal/billing/invoices")
    Object createInvoiceInternal(@RequestBody CreateInvoiceRequest request);
}
