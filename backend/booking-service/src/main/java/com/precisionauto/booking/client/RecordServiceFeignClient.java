package com.precisionauto.booking.client;

import com.precisionauto.booking.dto.CreateRecordRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "record-service")
public interface RecordServiceFeignClient {

    @PostMapping("/internal/records")
    Object createServiceRecordInternal(@RequestBody CreateRecordRequest request);
}
