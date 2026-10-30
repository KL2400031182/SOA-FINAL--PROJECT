# Automated Testing Suite Documentation

## Test Frameworks
- JUnit 5
- Mockito
- Spring Boot Test (`@SpringBootTest`)

## Executing Tests
To run unit and integration tests across all microservices:
```bash
cd backend
mvn clean test
```

## Unit Test Coverage Summary
1. **AuthServiceTest**:
   - `testRegisterSuccess()`
   - `testRegisterDuplicateEmailThrowsException()`
   - `testLoginSuccess()`
   - `testLoginInvalidCredentialsThrowsException()`

2. **BookingServiceTest**:
   - `testCreateAppointmentSuccess()`
   - `testCreateAppointmentCollisionThrowsBookingCollisionException()` (Verifies `HTTP 409 CONFLICT` rejection for overlapping service bay bookings)
   - `testInvalidTimeThrowsException()`
   - `testCancelAppointment()`

3. **RecordServiceTest**:
   - `testCreateRecord()`
   - `testGetRecordsByVehicleId()`
   - `testUpdateRecord()`

4. **BillingServiceTest**:
   - `testCreateInvoiceCalculatesDynamicTotalsCorrectly()` (Verifies subtotal, 18% tax, and total calculation)
   - `testNegativeCostsThrowsInvalidBillingException()`
   - `testUpdatePaymentStatus()`
