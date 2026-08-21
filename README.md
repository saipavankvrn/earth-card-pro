# 🌱 SoilSmart: Digital Soil Health Card Management System

[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![TanStack Start](https://img.shields.io/badge/TanStack_Start-Beta-red.svg)](https://tanstack.com/router)
[![Flask](https://img.shields.io/badge/Flask-3.1-black.svg)](https://flask.palletsprojects.com/)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0-red.svg)](https://www.sqlalchemy.org/)
[![Database](https://img.shields.io/badge/Database-SQLite%20%7C%20MySQL-yellow.svg)]()

**Repository**: [https://github.com/saipavankvrn/earth-card-pro](https://github.com/saipavankvrn/earth-card-pro)

SoilSmart is a comprehensive, role-based platform designed to digitize and manage the lifecycle of agricultural soil health testing. By connecting farmers, soil testing laboratories, and agricultural administrators, SoilSmart streamlines sample tracking, automates soil health score calculations, and provides actionable, data-driven fertilizer recommendations.

---

## ✨ Core Features Breakdown

### 👨‍🌾 Farmer Portal
- **Real-Time Dashboard**: Get quick insights into your registered plots, active tests, and overall soil health index.
- **Plot Management**: Register and map farm fields with details like acreage, soil type, and primary crop.
- **Digital Soil Health Cards**: View completed lab analyses encompassing Nitrogen (N), Phosphorus (P), Potassium (K), pH, Organic Carbon (OC), and Moisture.
- **Automated Recommendations**: Receive actionable, dynamic fertilizer application recommendations based on chemical deficiencies and optimal ranges.

### 🧪 Laboratory Console
- **Sample Intake Queue**: Track and manage the lifecycle of incoming soil samples (Pending → Processing → Completed).
- **Measurement Submission Form**: Dedicated interface for technicians to input chemical metrics directly from lab equipment.
- **Automated Scoring Engine**: The backend rule engine automatically generates a standardized 0-100 soil health score upon result submission.

### 🛡️ Administrative Panel
- **System Telemetry**: Access global statistics, regional aggregate indexes, and soil wellness distribution charts.
- **User Management**: Oversee platform registrations, audit roles, and securely toggle account access.
- **Testing Audit Trails**: Monitor testing volumes and lab output metrics over time.

---

## 🏗️ Architecture & Directory Tree

SoilSmart utilizes a decoupled architecture with a TanStack Start (React + TypeScript) frontend and a Flask REST API backend.

```text
earth-card-pro/
├── backend/                  # Flask REST API
│   ├── app/
│   │   ├── routes/           # Blueprints (auth.py, farmer.py, lab.py, admin.py)
│   │   ├── services/         # Business logic (e.g., soil_engine.py)
│   │   ├── config.py         # App configuration
│   │   ├── models.py         # SQLAlchemy ORM models
│   │   └── __init__.py       # App factory
│   ├── run.py                # Backend entry point (Port 5000)
│   ├── seed.py               # Database initialization and mock data seeder
│   └── requirements.txt      # Python dependencies
├── src/                      # TanStack Start Frontend
│   ├── components/           # Reusable UI elements (Tailwind CSS, shadcn/ui)
│   ├── lib/                  # Utilities, API client (api.ts), Auth Context (auth.ts)
│   └── routes/               # File-based routing (farmer/, lab/, admin/, login)
├── package.json              # Node dependencies
└── README.md                 # Project documentation
```

---

## 🗄️ Database Schema

The backend uses SQLAlchemy ORM to manage 7 highly relational entities.

```mermaid
erDiagram
    User ||--o| FarmerProfile : has
    User ||--o| Laboratory : has
    FarmerProfile ||--o{ Field : owns
    Laboratory ||--o{ SoilSample : processes
    Field ||--o{ SoilSample : produces
    SoilSample ||--o| SoilReport : generates
    SoilReport ||--o{ Recommendation : includes

    User {
        int id PK
        string email
        string password_hash
        string full_name
        string role
        boolean is_active
    }
    FarmerProfile {
        int id PK
        int user_id FK
        string village
        string district
        float total_land_acres
        string primary_crops
    }
    Laboratory {
        int id PK
        int user_id FK
        string lab_name
        string registration_no
    }
    Field {
        int id PK
        int farmer_id FK
        string field_name
        float area_acres
        string soil_type
    }
    SoilSample {
        int id PK
        string sample_code
        int field_id FK
        int lab_id FK
        string status
    }
    SoilReport {
        int id PK
        int sample_id FK
        float overall_health_score
        float nitrogen
        float phosphorus
        float potassium
        float ph
    }
    Recommendation {
        int id PK
        int report_id FK
        string parameter
        string advice_text
        string severity
    }
```

---

## 🚀 Local Installation & Run Guide

### 1. Backend Setup (Flask API)
Open a terminal in the project root and navigate to the backend directory:
```bash
cd backend
```
Create a virtual environment and activate it:
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```
Install dependencies:
```bash
pip install -r requirements.txt
```
Initialize and seed the database with mock data:
```bash
python seed.py
```
Start the Flask development server (runs on `http://127.0.0.1:5000`):
```bash
python run.py
```

### 2. Frontend Setup (React / TanStack Start)
Open a **new** terminal in the project root (`earth-card-pro/`):
```bash
npm install
```
Start the Vite development server (typically runs on `http://localhost:5173` or `http://localhost:8080`):
```bash
npm run dev
```

> **Note on API Routing**: The frontend is pre-configured with a Vite proxy (`vite.config.ts`). All requests made to `/api/*` are automatically forwarded to the local Flask backend at `http://127.0.0.1:5000`, solving CORS issues and simplifying local development.

---

## 🔑 Default Seed Credentials

After running `seed.py`, the following accounts are available for testing:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@soilsmart.example.com` | `password123` |
| **Laboratory** | `meena.sharma@lab.example.com` | `password123` |
| **Farmer** | `ravi.kumar@example.com` | `password123` |

---

## 📡 REST API Reference

The backend provides JWT-secured RESTful endpoints (`/api/*`):

- **Authentication** (`/api/auth`)
  - `POST /register`: Register a new account.
  - `POST /login`: Authenticate and receive an access token.
  - `GET /me`: Validate current session and retrieve profile details.
- **Farmer Workflows** (`/api/farmer`)
  - `GET /dashboard`: Aggregated summary and latest score.
  - `GET /fields` & `POST /fields`: Manage farm plots.
  - `GET /tests`: Track ongoing soil sample statuses.
  - `GET /reports`: Access finalized Soil Health Cards.
- **Laboratory Workflows** (`/api/lab`)
  - `GET /dashboard`: Testing queue statistics.
  - `GET /samples`: List of assigned intake samples.
  - `PATCH /samples/<id>/status`: Update processing state.
  - `POST /results`: Submit chemical metrics and finalize the report.
- **Admin Controls** (`/api/admin`)
  - `GET /analytics`: System-wide testing telemetry.
  - `GET /users` & `PATCH /users/<id>/status`: Directory management.

---

## 🗺️ Roadmap & Author Credits

**Future Features Planned:**
- 📄 Automated PDF Generation & Export for Soil Health Cards.
- 📱 SMS Integration for real-time sample processing alerts.
- 🌐 Multilingual Support (Telugu, Hindi, English).

**Author:**
Designed and developed by **Kopparthi Venkata Naga Sai Yaswanth (saipavankvrn)**.
