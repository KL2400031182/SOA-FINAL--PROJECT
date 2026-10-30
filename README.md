# PrecisionAuto Care — Automotive Fleet Maintenance & Service Operations Platform (PS024)

PrecisionAuto Care is a cloud-native, microservices-based web application for garage and automotive fleet service operations. Built with Java 21 / Spring Boot 3.x microservices, MySQL database, Spring Cloud Gateway, Eureka Service Discovery, and a modern React frontend dashboard.

---

## 🎓 MOOC Certificate Progress (Review-1 Rubric Section)

| Requirement Field | Record Information (To be updated manually) |
| :--- | :--- |
| **MOOC Name** | *[Insert MOOC Course Platform / Provider, e.g., Coursera / edX / NPTEL]* |
| **Platform** | *[e.g., Coursera / Udemy / Infosys Springboard]* |
| **Course Name** | *[Insert Course Name, e.g., Building Microservices with Spring Boot & Cloud]* |
| **Start Date** | *[Insert Start Date, e.g., 2026-08-01]* |
| **Completion Percentage** | **50% Completed** |
| **Certificate Status** | In Progress |
| **Certificate Link** | *[Insert Certificate Verification URL]* |

---

## 🚀 Quick Start Guide

### 1. Project Directory Layout
- **`backend/`**: Open with **Spring Tool Suite 4 (STS-4)** or IntelliJ / VS Code. Contains 6 Maven Spring Boot microservices.
- **`frontend/`**: Open with **VS Code**. Contains Vite + React frontend dashboard web application.

### 2. Running Backend Microservices (Spring Tool Suite 4 / Maven)
Open terminal in `backend/` and execute:
```bash
# Build and run all tests
mvn clean test

# Run Eureka Discovery Server (Port 8761)
cd eureka-server && mvn spring-boot:run

# Run API Gateway (Port 8080)
cd api-gateway && mvn spring-boot:run

# Run Microservices
cd auth-service && mvn spring-boot:run      # Port 8081
cd booking-service && mvn spring-boot:run   # Port 8082
cd record-service && mvn spring-boot:run    # Port 8083
cd billing-service && mvn spring-boot:run   # Port 8084
```

### 3. Running Frontend Application (VS Code)
Open terminal in `frontend/` and execute:
```bash
npm install
npm run dev
```
Access frontend at: `http://localhost:3000`

---

## 🔑 Environment Variables & Security

| Variable Name | Default Local Value | Production Setting |
| :--- | :--- | :--- |
| `DB_USERNAME` | `sa` (H2 In-Memory fallback) | `root` / MySQL user |
| `DB_PASSWORD` | `""` | Strong password |
| `DB_URL` | `jdbc:h2:mem:...` | `jdbc:mysql://localhost:3306/precision_auto_db` |
| `JWT_SECRET` | `PrecisionAutoCareSuperSecretKey...` | 256-bit secret key |

---

## 🐳 Docker Container Deployment

To launch MySQL, Eureka Server, Gateway, and all 4 Microservices with a single command:
```bash
docker-compose up --build -d
```

---

## 🧪 Postman & API Verification

Import the endpoints from [`docs/api-documentation.md`](file:///c:/project%20-soa/docs/api-documentation.md):

1. **Register**: `POST http://localhost:8080/auth/register`
2. **Login**: `POST http://localhost:8080/auth/login` (Copy returned JWT token)
3. **Add Vehicle**: `POST http://localhost:8080/vehicles` with Header `Authorization: Bearer <JWT>`
4. **Book Service**: `POST http://localhost:8080/bookings/appointments`
5. **Verify Bay Collision (409 Conflict)**: Post another booking for the same service bay, date, and overlapping time window to verify rejection:
```json
{
  "message": "Service bay is already booked for the selected time.",
  "available": false
}
```

---

## 📜 Documentation Index

- 📐 [Architecture Overview](file:///c:/project%20-soa/docs/architecture.md)
- 🔌 [API Endpoints Documentation](file:///c:/project%20-soa/docs/api-documentation.md)
- 🗄️ [Database Design & MySQL Schema](file:///c:/project%20-soa/docs/database-design.md)
- 🧪 [Automated Test Suite](file:///c:/project%20-soa/docs/testing.md)
- 📰 [LinkedIn Article (DTI Requirement)](file:///c:/project%20-soa/docs/linkedin-article.md)
- 📄 [DTI Comprehensive Project Article & Societal Analysis](file:///c:/project%20-soa/docs/project-article.md)
- 🎨 [DTI Design Thinking Specification & Infographics](file:///c:/project%20-soa/docs/dti-design-thinking.md)
