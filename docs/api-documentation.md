# API Documentation & Endpoints Specification

Base URL (via Gateway): `http://localhost:8080`

---

## 1. Authentication Service (`/auth`)

### Register User
- **Method**: `POST`
- **URL**: `/auth/register`
- **Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "9998887772",
  "role": "CUSTOMER"
}
```
- **Response** (`201 Created`):
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "CUSTOMER"
}
```

### User Login
- **Method**: `POST`
- **URL**: `/auth/login`
- **Request Body**:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
- **Response** (`200 OK`): JWT Token Payload

---

## 2. Service Booking & Vehicles (`/bookings`, `/vehicles`)

### Create Vehicle
- **Method**: `POST`
- **URL**: `/vehicles`
- **Headers**: `Authorization: Bearer <JWT>`
- **Request Body**:
```json
{
  "customerId": 1,
  "registrationNumber": "KA-01-AB-1234",
  "make": "Toyota",
  "model": "Camry",
  "year": 2022,
  "fuelType": "Hybrid",
  "mileage": 25000,
  "vin": "VIN1234567890ABC"
}
```

### Create Appointment (With Bay Collision Prevention)
- **Method**: `POST`
- **URL**: `/bookings/appointments`
- **Headers**: `Authorization: Bearer <JWT>`
- **Request Body**:
```json
{
  "customerId": 1,
  "vehicleId": 1,
  "serviceType": "Oil & Filter Change",
  "serviceDate": "2026-09-20",
  "startTime": "10:00:00",
  "endTime": "11:30:00",
  "serviceBay": "Bay-1",
  "notes": "Regular maintenance"
}
```
- **Collision Error Response** (`409 Conflict`):
```json
{
  "message": "Service bay is already booked for the selected time.",
  "available": false
}
```

---

## 3. Service Record Service (`/records`)

### Create Service Record
- **Method**: `POST`
- **URL**: `/records`
- **Headers**: `Authorization: Bearer <JWT>`

---

## 4. Billing Service (`/billing`)

### Get Invoice by ID
- **Method**: `GET`
- **URL**: `/billing/invoices/{id}`
- **Headers**: `Authorization: Bearer <JWT>`
- **Response** (`200 OK`):
```json
{
  "id": 1,
  "invoiceNumber": "INV-1726500000-A1B2",
  "customerId": 1,
  "vehicleId": 1,
  "laborCost": 125.0,
  "partsCost": 120.0,
  "serviceCharge": 30.0,
  "tax": 49.5,
  "discount": 0.0,
  "totalAmount": 324.5,
  "paymentStatus": "PENDING"
}
```
