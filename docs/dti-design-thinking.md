# PrecisionAuto Care: Design Thinking & Innovation (DTI) Specification

This document presents the complete human-centric **Design Thinking & Innovation (DTI)** framework for **PrecisionAuto Care**, detailing Empathy Mapping, User Personas, Customer Journey Maps, and the Proposed Architectural Solution.

---

## 1. 🧠 DTI Empathy Mapping & User Persona

![PrecisionAuto Care DTI Empathy Map & User Persona](file:///c:/project%20-soa/docs/dti_empathy_map_persona.jpg)

*Figure 1: Design Thinking & Innovation (DTI) — Primary Persona Profile & 4-Quadrant Empathy Map*

### 1.1 Primary Persona Breakdown
- **Name & Title:** Sandeep — Fleet & Logistics Manager (Vehicle & Fleet Owner)
- **Goals:** 
  - Minimize vehicle and fleet downtime to protect business revenue.
  - Transparent, formulaic, and itemized billing without surprise charges.
  - Efficient, reliable appointment booking with guaranteed garage bay slots.
- **Frustrations:**
  - Physical service bay collisions and workshop floor overcrowding.
  - Opaque repair estimates and non-itemized invoices.
  - Lack of real-time communication during active repairs.

### 1.2 The 4-Quadrant Empathy Map
- **SAYS:** 
  - *"This delay is costing our business revenue!"*
  - *"Why is my car still waiting outside when I booked for a specific time?"*
  - *"I need a verifiable, clear cost estimate before work starts."*
- **THINKS:**
  - *"Are there hidden charges on this bill?"*
  - *"I worry that unexpected breakdowns will impact our daily deliveries."*
  - *"Will this repair actually last, or will I be back next month?"*
- **DOES:**
  - Calls garages manually for updates.
  - Flips through grease-stained glove-compartment paper logbooks.
  - Attempts to schedule maintenance weeks in advance.
- **FEELS:**
  - **Frustrated** by long wait times and unorganized bay allocation.
  - **Anxious** about sudden vehicle breakdown on highways.
  - **Distrustful** of arbitrary repair quotations.
- **PAINS:** Lost revenue from vehicle downtime, lack of transparent pricing, inefficient garage workflow.
- **GAINS:** Streamlined bay reservations, predictable pricing with 18% GST itemization, verified repair logs.

---

## 2. 🗺️ DTI Customer Journey Map & Proposed Solution

![PrecisionAuto Care Customer Journey Map & Proposed Solution](file:///c:/project%20-soa/docs/dti_customer_journey_solution.jpg)

*Figure 2: Design Thinking & Innovation (DTI) — 5-Stage Customer Journey Map & Proposed Architecture Solution*

### 2.1 The 5 Journey Stages
| Stage | User Actions | Touchpoints | Emotional State | Key Friction Points |
| :---: | :--- | :--- | :---: | :--- |
| **1. Awareness** | Searches for service packages, diagnostic offerings, and pricing estimates. | Landing Page, Service Catalog | 😐 Neutral | Difficulty finding clear upfront pricing. |
| **2. Bay Booking** | Selects vehicle, date, and specific physical service bay. | Visual Bay Selector, Interactive Calendar | 😊 Empowered | Scheduling conflicts and bay double-booking. |
| **3. Workshop Servicing** | Vehicle arrives at workshop; technician initiates repair in the assigned bay. | Workshop Terminal, Physical Bay Lift | 😃 Reassured | Delay caused by previous cars occupying the bay. |
| **4. Real-Time Tracking** | Receives status progression notifications (`PENDING` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `COMPLETED`). | Customer Dashboard, Live Status Tracker | 😌 Confident | Anxiety about repair duration and progress. |
| **5. Invoicing & Pickup** | Reviews itemized invoice (Parts + Labor + 18% Tax) and completes payment. | Digital Invoice, Payment Gateway | 🤩 Delighted | "Bill shock" from unexpected hidden charges. |

---

## 3. 🛠️ Proposed Solution Pillars

PrecisionAuto Care directly resolves each friction point discovered in the design thinking lifecycle:

1. **Zero-Overlap Bay Collision Engine:**
   - Evaluates: $\text{Overlap} \iff (\text{newStart} < \text{existingEnd}) \land (\text{newEnd} > \text{existingStart})$.
   - Completely prevents double-booking of physical workshop bays with immediate HTTP 409 Conflict validation.
2. **Automated Microservices Pipeline (OpenFeign IPC):**
   - Seamless data choreography: `Booking Service` $\rightarrow$ `Record Service` $\rightarrow$ `Billing Service`.
   - Eliminates manual handoffs and paper job cards.
3. **Dynamic Itemized Invoicing:**
   - Mathematically verified pricing: $\text{Subtotal} = \text{Parts} + (\text{Labor Hours} \times \text{Rate})$; $\text{Tax} = \text{Subtotal} \times 0.18$.
   - Delivers transparent, auditable billing with complete tax compliance.
4. **Multi-Role Web Dashboard:**
   - Dedicated, role-tailored interfaces for **Customers**, **Technicians**, and **Administrators** built with React 18, Vite, and Spring Cloud Gateway.
