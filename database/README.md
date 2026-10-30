# PrecisionAuto Care Database System (`database/`)

This directory contains the MySQL Database DDL scripts, initialization utilities, and schema documentation for **PrecisionAuto Care Microservices Platform (PS024)**.

---

## 🗄️ Database Files Index

| File | Description |
| :--- | :--- |
| **`schema.sql`** | Complete MySQL DDL tables creation, indexes, constraints, and seed demo data. |
| **`init_mysql.ps1`** | PowerShell script to automatically import `schema.sql` into local MySQL on port 3306. |
| **`README.md`** | Complete database schema documentation and ER relationship guide. |

---

## 📊 Database Tables & Relationships

```
                        [users]
                           | (1:N)
                           v
                      [vehicles]
                           | (1:N)
                           v
                    [appointments]
                           | (1:1)
                           v
                   [service_records]
                           | (1:1)
                           v
                       [invoices]
```

### Table Specifications

1. **`users`**
   - `id`: BIGINT (Primary Key, Auto-Increment)
   - `email`: VARCHAR(255) (Unique Index)
   - `role`: `CUSTOMER`, `TECHNICIAN`, `ADMIN`

2. **`vehicles`**
   - `id`: BIGINT (Primary Key)
   - `customer_id`: BIGINT (Index)
   - `registration_number`: VARCHAR(100) (Unique Index)

3. **`appointments`**
   - `id`: BIGINT (Primary Key)
   - `service_date`: DATE (Index)
   - `service_bay`: VARCHAR(100) (Index)
   - `technician_id`: BIGINT (Index)
   - `customer_id`: BIGINT (Index)

4. **`service_records`**
   - `id`: BIGINT (Primary Key)
   - `vehicle_id`: BIGINT (Index)
   - `appointment_id`: BIGINT (Index)

5. **`invoices`**
   - `id`: BIGINT (Primary Key)
   - `invoice_number`: VARCHAR(100) (Unique Index)
   - `customer_id`: BIGINT (Index)
   - `appointment_id`: BIGINT (Index)

---

## 💻 How to Import into Local MySQL

### Option 1: Command Line
```bash
mysql -u root -p < database/schema.sql
```

### Option 2: PowerShell Automated Script
```powershell
.\database\init_mysql.ps1 -MySQLUser "root"
```

### Option 3: Docker Compose
```bash
docker-compose up -d mysql
```
