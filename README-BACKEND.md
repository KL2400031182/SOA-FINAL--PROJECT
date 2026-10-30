# PrecisionAuto Care - Backend Microservices System

Welcome to the backend service ecosystem for **PrecisionAuto Care (PS024)**. This package contains the complete microservice architecture, database initialization scripts, container definitions, and startup scripts.

---

## 🏗️ Architecture Overview

The backend is built with **Spring Boot & Spring Cloud** using a Microservices Architecture:

| Service | Port | Description |
| :--- | :--- | :--- |
| **Eureka Server** | `8761` | Service Registry & Discovery Server |
| **API Gateway** | `8080` | Spring Cloud Gateway (Single Entry Point & JWT Routing) |
| **Auth Service** | `8081` | Authentication, RBAC, JWT Token Issuance & User Management |
| **Booking Service** | `8082` | Vehicle Profiles, Service Slot Booking & Appointments |
| **Record Service** | `8083` | Vehicle Job Cards, Service Logs & Work Orders |
| **Billing Service** | `8084` | Invoicing, Cost Calculation & Service Charges |
| **Payment Service** | `8085` | Payment Processing, Receipts, Lifecycle States & Audit |
| **MySQL Database** | `3306` | Centralized Database (`precision_auto_db`) |

---

## 📋 Prerequisites

- **Java JDK**: 17 or higher (`java -version`)
- **MySQL Server**: 8.0 or higher (or Docker)
- **Maven**: 3.8+ (required only if building from source, `mvn -version`)

---

## 🚀 Quick Start Guide

### Step 1: Initialize Database

#### Option A: Using Local MySQL
1. Ensure your MySQL server is running on port `3306`.
2. Run the SQL script located at:
   - `database/schema.sql` or `backend/database-schema.sql`
   ```bash
   mysql -u root -p < database/schema.sql
   ```
3. Alternatively, in PowerShell:
   ```powershell
   cd database
   .\init_mysql.ps1
   ```

#### Option B: Using Docker for MySQL
```bash
docker-compose up -d mysql
```

---

### Step 2: Running the Services

#### Option 1: Instant Launch (Using Pre-built JARs)
If you have the **Full Package** containing the `target/` directories, simply double-click or run:
```cmd
start-backend.bat
```
This automatically launches all 6 microservices in order with appropriate startup delays.

#### Option 2: Building from Source (Using Maven)
If you have the **Source-Only Package** or made changes to the code:
1. Open a terminal in the `backend/` folder:
   ```bash
   cd backend
   mvn clean package -DskipTests
   ```
2. Once the build completes, run `start-backend.bat` from the root folder, or run the JARs individually.

#### Option 3: Running via Docker Compose
To run all microservices and MySQL inside Docker:
```bash
docker-compose up --build
```

---

## 🔑 Demo User Credentials

The database schema pre-populates three test users with default password **`password123`**:

| Role | Email | Password |
| :--- | :--- | :--- |
| **ADMIN** | `admin@precisionauto.com` | `password123` |
| **TECHNICIAN** | `tech@precisionauto.com` | `password123` |
| **CUSTOMER** | `customer@precisionauto.com` | `password123` |

---

## 🌐 Endpoints & Health Checks

- **Eureka Dashboard**: [http://localhost:8761](http://localhost:8761)
- **API Gateway**: [http://localhost:8080](http://localhost:8080)
  - Auth APIs: `http://localhost:8080/api/auth/...`
  - Booking APIs: `http://localhost:8080/bookings/...` & `/vehicles/...`
  - Record APIs: `http://localhost:8080/records/...`
  - Billing APIs: `http://localhost:8080/billing/invoices/...`
  - Payment Service APIs: `http://localhost:8080/billing/payments/...` (or `/payments/...`)
    - Process Payment & Issue Receipt: `POST /billing/payments`
    - Get Customer Receipts: `GET /billing/payments/customer/{customerId}`
    - Get Receipt by Number: `GET /billing/payments/receipts/{receiptNumber}`
    - Get Receipt by Invoice: `GET /billing/payments/invoice/{invoiceId}`
    - Filter Receipts by State & Date: `GET /billing/payments/receipts?status=SUCCESS&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`
    - Update Payment State: `PUT /billing/payments/{id}/status`
    - Available Payment States (`PENDING`, `SUCCESS`, `FAILED`, `REFUNDED`): `GET /billing/payments/statuses`
