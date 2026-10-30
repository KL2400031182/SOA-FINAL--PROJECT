package com.precisionauto.billing.entity;

/**
 * Represents the lifecycle state of a payment receipt.
 */
public enum PaymentReceiptStatus {
    PENDING,
    SUCCESS,
    FAILED,
    REFUNDED
}
