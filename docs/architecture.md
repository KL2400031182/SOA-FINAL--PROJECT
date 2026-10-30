# Microservices System Architecture

## System Diagram

```
                 FRONTEND (React Web Application)
                               |
                               v
                       API GATEWAY (8080)
                               |
                        JWT AUTH CHECK
                               |
          -------------------------------------------
          |            |              |             |
          v            v              v             v
       AUTH        BOOKING         RECORD        BILLING
      (8081)        (8082)         (8083)        (8084)
                       |              |
                       +--- OpenFeign-+--- OpenFeign
                                                    |
                                                    v
                                                 EUREKA (8761)
```

## Microservices Table

| Microservice | Port | Database | Primary Responsibility |
| :--- | :--- | :--- | :--- |
| `eureka-server` | 8761 | N/A | Service Discovery Registry |
| `api-gateway` | 8080 | N/A | Request Routing, JWT Validation, CORS |
| `auth-service` | 8081 | MySQL (`users`) | User Registration, Login, JWT Generation, BCrypt |
| `booking-service` | 8082 | MySQL (`vehicles`, `appointments`) | Vehicle Management, Appointment Scheduling, Collision Prevention |
| `record-service` | 8083 | MySQL (`service_records`) | Maintenance History Tracking, Parts & Labor Logging |
| `billing-service` | 8084 | MySQL (`invoices`) | Dynamic Invoice Calculation & Payment Tracking |

## Load Balancing
Services support horizontal scaling by launching multiple instances on dynamic ports:
```bash
java -jar booking-service.jar --server.port=8085
java -jar booking-service.jar --server.port=8086
```
Spring Cloud LoadBalancer inside the API Gateway automatically load balances incoming requests across registered instances via `lb://BOOKING-SERVICE`.
