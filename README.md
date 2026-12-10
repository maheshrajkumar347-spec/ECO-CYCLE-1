# ♻️ ECOCYCLE
### *Bringing the Informal Collector into the Formal Recycling Chain*
**Smart India Hackathon 2026 | Problem Statement: SIH26229**

---

## 🌟 Executive Summary
In India, an estimated **4 million informal waste collectors** divert over 70% of urban dry recyclables from landfills. However, they lack digital identity, formal recognition, transparent pricing tools, and direct linkages to bulk recycling industries.

**EcoCycle** is a full-stack, AI-powered circular economy platform that unites:
1. **Citizens / Societies** — Schedule doorstep scrap pickups, scan materials with AI, track carbon offsets, and earn Eco Points.
2. **Informal Waste Collectors** — Receive geo-dispatched requests, weigh scrap with certified digital scales, issue instant receipts, and earn direct livelihoods.
3. **Authorized Recyclers** — Procure sorted bulk scrap directly from aggregator hubs and track industrial recycling stages.
4. **Municipal Government & Pollution Boards** — Monitor real-time ward waste heatmaps, approve collector KYC, manage grievances, and enforce ESG compliance.
5. **Super Admin** — Dynamic Minimum Support Price (MSP) regulator for scrap categories.

---

## 🏗️ System Architecture

```
                               ┌────────────────────────┐
                               │  Citizen / Households  │
                               └───────────┬────────────┘
                                           │ (AI Scan & Pickup Booking)
                                           ▼
┌───────────────────────┐      ┌────────────────────────┐      ┌────────────────────────┐
│   Municipal Govt      │◄────►│  FastAPI Backend Core  │◄────►│   EcoCycle Collector   │
│ (Heatmaps & Approvals)│      │  (RBAC, AI & Geo-Route)│      │ (Weigh-in, GPS & UPI)  │
└───────────────────────┘      └───────────┬────────────┘      └───────────┬────────────┘
                                           │                               │ (Bulk Scrap Sale)
                                           ▼                               ▼
                               ┌────────────────────────┐      ┌────────────────────────┐
                               │  Database (MySQL 8.x)  │      │  Authorized Recycler   │
                               │  28 Relational Tables  │      │ (Reprocessing & ESG)   │
                               └────────────────────────┘      └────────────────────────┘
```

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
|---|---|
| **Frontend** | React 18, Vite, TypeScript, Tailwind CSS, Lucide React, Leaflet (OpenStreetMap), Recharts, Framer Motion |
| **Backend** | Python 3.13, FastAPI, Uvicorn, SQLAlchemy ORM, Pydantic v2, PyJWT, bcrypt |
| **Database** | MySQL 8.x (DDL Scripts) + Auto-Fallback SQLite for instant zero-config testing |
| **AI & Vision** | OpenCV heuristics, Pillow image analysis, Carbon emission algorithm, Geo-Haversine optimizer |
| **Document Engine**| ReportLab (PDF Digital Receipts & Green Citizen Certificates with QR codes) |

---

## 🚀 Quick Start (1-Click Launch)

### Option A: Automatic Batch Launcher (Windows)
Double-click `run_project.bat` or run:
```powershell
.\run_project.bat
```
This automatically launches both backend and frontend servers.

### Option B: Manual Launch

#### 1. Start Backend:
```bash
cd backend
pip install -r requirements.txt
python main.py
```
*Backend runs at: `http://127.0.0.1:8000`*  
*Interactive Swagger API Docs: `http://127.0.0.1:8000/docs`*

#### 2. Start Frontend:
```bash
cd frontend
npm install
npm run dev
```
*Web Application runs at: `http://localhost:5173`*

---

## 🔑 Pre-Configured Demo Personas (1-Click Login)

The web UI contains a floating **"SIH 1-Click Demo"** bar at the bottom for instant switching:

| Role | Demo Login (Email / Phone) | Default Password | Persona Details |
|---|---|---|---|
| **Citizen** | `citizen@ecocycle.org` / `9876543210` | `Admin@123` | Aarav Sharma (Silver Tier, 1,420 Eco Points) |
| **Collector** | `collector@ecocycle.org` / `9876543211` | `Admin@123` | Ramesh Kumar (Tempo MH-02-DW-4921, 4.9 Rating) |
| **Authorized Recycler** | `recycler@ecocycle.org` / `9876543212` | `Admin@123` | GreenEarth Polymers Pvt Ltd (MIDC Turbhe) |
| **Municipal Officer** | `govt@ecocycle.org` / `9876543213` | `Admin@123` | Dr. Priya Deshmukh (Zonal SWM Officer) |
| **Super Admin** | `admin@ecocycle.org` / `9876543214` | `Admin@123` | Platform Administrator (Price Manager) |

---

## 💡 Key Features by Role

### 1. Citizen Portal
- **AI Scrap Material Scanner**: Upload photo $\to$ AI extracts category, estimated weight, fair market payout, and hazard warnings.
- **Doorstep Booking**: Paper, PET/HDPE Plastic, Metals, Glass, E-Waste, Textiles with instant pricing.
- **Live GPS Collector Tracker**: Interactive Leaflet map with collector vehicle marker, turn-by-turn route, and ETA.
- **Eco Points & Gamification**: Tier badges (Bronze, Silver, Gold, Diamond), City Leaderboard, and partner coupon redemption.
- **Green Citizen Certificate**: Official printable certificate with QR code verification.
- **Digital Scrap Invoices**: Detailed receipts with itemized weights and verified payments.

### 2. Collector Portal
- **Online / Offline Availability Radar**: Broadcasts real-time tempo GPS coordinates.
- **Nearby Jobs Radar**: Instant notification when a citizen in the operating ward books scrap.
- **Digital Scale Weigh-in**: Record actual weights, auto-compute total payout, and accept Cash/UPI/Wallet.
- **Instant Wallet Withdrawal**: Withdraw earnings directly to linked UPI ID.
- **Municipal KYC Accreditation**: Verified badge with vehicle and Aadhaar linkage.

### 3. Recycler Portal
- **Aggregated Scrap Marketplace**: Bulk listings from verified collection yards (e.g., 1,200 kg Paper @ ₹16.50/kg).
- **Procurement & Logistics**: 1-click bulk purchase orders with transport tracking.
- **Processing Stage Tracker**: Move batches across *Sorted* $\to$ *Baled* $\to$ *Shredded* $\to$ *Granulated* $\to$ *Recycled Flakes*.
- **Industrial Carbon Credits**: Generate ESG sustainability compliance records.

### 4. Municipal Government Portal
- **City Waste Heatmaps**: Ward-level collection density (Ward-K/West, Ward-H/West, Ward-G/North, etc.).
- **Collector KYC Approval Queue**: Inspect and approve informal pickers into the formal system.
- **Citizen Grievance Redressal**: Resolve complaints on scale calibration or late arrivals.
- **Carbon Accounting Export**: 1-click CSV download for municipal solid waste audits.

### 5. Super Admin Portal
- **Dynamic MSP Price Manager**: Update baseline prices per kg in real-time.
- **Global User Directory**: Full RBAC management.
- **System Audit Logs**: Real-time traceability.

---

## 🗄️ Database Architecture (28+ Normalized Tables)
- Complete MySQL 8.x schema in [`database/schema.sql`](file:///D:/clg/SIH/kabadiwala-connect/database/schema.sql)
- Seed data script in [`database/seed_data.sql`](file:///D:/clg/SIH/kabadiwala-connect/database/seed_data.sql)
- Entity Relationship Documentation in [`database/erd_diagram.md`](file:///D:/clg/SIH/kabadiwala-connect/database/erd_diagram.md)

---

## 🏆 Smart India Hackathon Alignment
- **Problem Code**: SIH26229
- **Domain**: Clean & Green Technology / Circular Economy / Urban Governance
- **Social Impact**: Uplifts informal waste workers into formal, digitally empowered green entrepreneurs.
