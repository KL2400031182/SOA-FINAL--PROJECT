# Designing a Microservices-Based Automotive Fleet Maintenance & Service Operations Platform

**By PrecisionAuto Care Engineering Team**

---

![PrecisionAuto Care Project Showcase Poster](file:///c:/project%20-soa/docs/project_showcase_poster.jpg)

*Figure 1: PrecisionAuto Care Project Showcase Banner & Architecture Overview*

---

![PrecisionAuto Care DTI Architecture](file:///c:/project%20-soa/docs/dti_system_architecture.jpg)

*Figure 2: Cloud-Native Microservices System Architecture & Data Pipelines*

---

### Executive Summary & Problem Statement

Modern automotive service centers and fleet managers face significant operational bottlenecks when relying on monolithic legacy systems. Common pain points include appointment scheduling collisions for physical service bays, manual and static invoice generation, lack of real-time service visibility for technicians, and slow system responsiveness during peak booking hours.

To solve these challenges for **PrecisionAuto Care**, we designed and implemented **PS024: Automotive Fleet Maintenance & Service Operations Platform**—a production-ready, cloud-native microservices application built with Spring Boot 3.x, Spring Cloud, MySQL, and a modern React frontend.

---

### Core Business Requirements

1. **Service Bay Collision Prevention**: Enforce zero-overlap algorithms for physical garage bays.
2. **Dynamic Invoice Calculation**: Real-time computation of labor, replacement parts, tax (18%), and promotional discounts.
3. **Automated Inter-Service Workflow**: Seamless event-driven data flow across `Booking` $\rightarrow$ `Service Record` $\rightarrow$ `Billing`.
4. **Role-Based Security**: Fine-grained JWT authentication across Customers, Technicians, and Admins.
5. **High Availability & Service Discovery**: Centralized routing via Spring Cloud Gateway with Eureka discovery.

---

### Microservices Architecture & System Decomposition

The platform is decomposed into six dedicated microservices operating under bounded contexts:

```
                          FRONTEND (React)
                                 |
                                 v
                       API GATEWAY (Port 8080)
                                 |
                     JWT AUTH & ROUTING FILTER
                                 |
        ----------------------------------------------------
        |                |                |                |
        v                v                v                v
   AUTH SERVICE   BOOKING SERVICE  RECORD SERVICE  BILLING SERVICE
   (Port 8081)      (Port 8082)      (Port 8083)     (Port 8084)
        |                |                |                |
        ----------------------------------------------------
                                 |
                                 v
                     EUREKA DISCOVERY SERVER
                           (Port 8761)
```

1. **Eureka Server (Port 8761)**: High-availability service registry allowing dynamic instance lookup without hardcoded IP addresses.
2. **API Gateway (Port 8080)**: Central entry point performing JWT signature validation, CORS handling, client rate-limiting, and load-balanced request routing (`lb://BOOKING-SERVICE`).
3. **Auth Service (Port 8081)**: Manages registration, BCrypt password hashing, role management, and JWT token issuance.
4. **Booking Service (Port 8082)**: Manages vehicle registrations and appointment schedules with server-side collision checks.
5. **Record Service (Port 8083)**: Tracks lifetime vehicle repair records, mileage, labor hours, and replaced parts.
6. **Billing Service (Port 8084)**: Dynamic invoice generation and payment state tracking.

---

### Technology Stack: Languages, Software Tools & Frameworks

| Category | Technologies & Tools Employed |
| :--- | :--- |
| **Programming Languages** | **Java (17 / 21)** (Backend logic), **JavaScript (ES6+) & JSX** (Frontend UI logic), **SQL** (MySQL schema & queries), **HTML5 & CSS3** (Vanilla responsive layouts), **Windows Batch** (`.bat`) |
| **Backend Frameworks** | Spring Boot 3.2.5, Spring Cloud 2023.0.1 (Gateway, Eureka Client, OpenFeign), Spring Data JPA / Hibernate, Spring Security, JJWT 0.11.5 |
| **Frontend Frameworks & Libs** | React 18.3, React Router DOM 6.23, Vite 5.2, Axios, Lucide React Icons |
| **Databases** | MySQL Server 8.0 (Production), H2 In-Memory Database (Local Testing) |
| **Development Software & IDEs** | Spring Tool Suite 4 (STS-4), IntelliJ IDEA, Visual Studio Code, Postman, MySQL Workbench |
| **Build & DevOps** | Apache Maven 3.9+, Node.js (v18+) & npm, Docker, Docker Compose, Git & GitHub |


---

### Key Technical Innovations

#### 1. Server-Side Service Bay Collision Prevention
To guarantee that two appointments are never scheduled for the same physical bay simultaneously, the system executes a mathematical interval overlap query in MySQL/JPA:

$$\text{Overlap} \iff (\text{newStart} < \text{existingEnd}) \land (\text{newEnd} > \text{existingStart})$$

If an overlap is detected, the Booking Service aborts transaction execution and responds with `HTTP 409 CONFLICT`:
```json
{
  "message": "Service bay is already booked for the selected time.",
  "available": false
}
```

#### 2. Inter-Service Communication Pipeline (OpenFeign)
When a technician marks an appointment as `COMPLETED`:
1. `Booking Service` triggers `Record Service` via OpenFeign (`POST /internal/records`).
2. `Record Service` logs the maintenance record and triggers `Billing Service` via OpenFeign (`POST /internal/billing/invoices`).
3. `Billing Service` dynamically calculates subtotal, 18% tax, and issues an itemized invoice.

#### 3. Security & Role-Based Access Control (RBAC)
- **Customer**: View own vehicles, book appointments, track repair history, view & pay invoices.
- **Technician**: View assigned daily jobs, start service, log parts & labor, finish service.
- **Admin**: System-wide user management, revenue monitoring, active service bay tracking.

---

### Digital Transformation & Innovation (DTI) Concepts

- **Decoupled Scalability**: Independent scaling of high-traffic services (e.g., Booking Service) via load balancers (`lb://BOOKING-SERVICE`).
- **Resilience & Fault Tolerance**: OpenFeign fallback strategies prevent cascade failures if downstream microservices experience latency.
- **Automated Continuous Integration**: Comprehensive test suites (JUnit 5, Mockito, `@SpringBootTest`) ensuring 100% build validity before deployment.

---

### Future Roadmap & Enhancements

- Integrating IoT telemetry from connected vehicles for predictive maintenance alerts.
- Automated SMS / Email notifications via AWS SNS / Twilio upon service completion.
- Payment Gateway integration (Stripe / Razorpay).

### GitHub Repository & Source Code

Explore the full open-source codebase, architecture documentation, and setup instructions on GitHub:
🔗 **GitHub Repository:** [https://github.com/KL2400031182/SOA-FINAL--PROJECT](https://github.com/KL2400031182/SOA-FINAL--PROJECT)

---

#PrecisionAutoCare #Microservices #SpringBoot #Java21 #ReactJS #SystemDesign #SoftwareArchitecture #DTI #CloudNative
