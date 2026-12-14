# Medical-Portal (MedPortal) — Project Architecture & Documentation

A full-stack **Healthcare Management Web Application** built to connect **Doctors**, **Patients**, and **Super Admins**. It consists of a responsive **React + Vite** single-page application (`app/`) and a hardened **Node.js + Express** REST API (`server/`), backed by **PostgreSQL (NeonDB)** and **Cloudinary**.

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (React + Vite SPA - /app)"]
        LAND["Landing Page (Home.jsx) + PublicOnlyRoute Guard"]
        AUTH["Role Auth (Doctor / Patient / Admin) + PasswordStrengthMeter"]
        DASH["Side-Panel Dashboards (Doctor / Patient / Admin)"]
        PROF["ProfileSettings (Name, Email, Phone, Address, Photo)"]
        VOICE["MedPortal Voice AI Chatbot (Web Speech STT + Female TTS)"]
        LS["localStorage (Tokens + Demo State Persistence)"]
        AX["Axios HTTP Client"]

        LAND --> AUTH --> DASH
        DASH --- PROF
        DASH --- VOICE
        DASH <--> LS
        DASH --> AX
    end

    subgraph Server["Backend (Node.js + Express - /server)"]
        EXP["Express App (Helmet, CORS, Rate Limit, 10kb JSON)"]
        MW["JWT Role Middleware (Doctor / Patient / Admin)"]
        DR["Doctor Routes & Controller"]
        PR["Patient Routes & Controller"]
        AR["Admin Routes & Controller"]
        MUL["Multer (PDF-only, 5 MB limit, temp cleanup)"]

        EXP --> DR & PR & AR
        DR & PR & AR --> MW
        DR --> MUL
    end

    subgraph External["External Services"]
        PG[("PostgreSQL / NeonDB (postgres.js)")]
        CLD["Cloudinary (uploads/pdf)"]
    end

    AX -- "HTTPS + Bearer JWT" --> EXP
    DR & PR & AR -- "SQL queries" --> PG
    MUL -- "Upload PDF" --> CLD
```

---

## 2. Technology Stack

### Frontend (`app/`)
- **React** (`^18.3.1`) & **Vite** (`^5.3.3`) — Component-based SPA and fast dev/build pipeline
- **React Router DOM** (`^6.25.1`) — Client-side routing with `PublicOnlyRoute` auth guards
- **Axios** (`^1.7.2`) — HTTP client for REST API communication
- **Web Speech API** (`SpeechRecognition` + `speechSynthesis`) — Free browser-native Voice AI input and clear female voice output
- **CSS3** — Responsive design system across desktop, tablet, and mobile (`Panel.css`, `Home.css`, `Auth.css`, `Chatbot.css`)
- **Vercel** (`app/vercel.json`) — SPA rewrite configuration (`/(.*) -> /`)

### Backend (`server/`)
- **Node.js & Express** (`^4.19.2`) — REST API server
- **PostgreSQL / NeonDB** (`postgres` `^3.4.4`) — Relational database queried via parameterized tagged template literals
- **Security Middleware**: `helmet`, `express-rate-limit` (auth endpoints), `cors` (configurable `CLIENT_URL`), `bcryptjs` (salt rounds `10`), `jsonwebtoken` (`1h` JWT)
- **Multer** (`^1.4.5-lts.1`) & **Cloudinary** (`^2.2.0`) — PDF-only (`<= 5 MB`) multipart upload, temp file cleanup, and cloud storage
- **dotenv** (`^16.4.5`) & **nodemon** (`^3.1.4`) — Environment config and dev auto-reload

---

## 3. Project Directory Structure

```text
Medical-Portal/
├── LICENSE
├── README.md
├── ARCHITECTURE.md
├── app/                                      # React + Vite Frontend
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx                           # Routes & PublicOnlyRoute guards
│       ├── Home.jsx                          # Healthcare landing page
│       ├── index.css                         # Global design tokens
│       ├── main.jsx                          # React entry point
│       ├── utils/
│       │   └── api.js                        # API_BASE_URL, demo data & localStorage helpers
│       ├── components/
│       │   ├── PasswordStrengthMeter.jsx     # Live 5-rule password strength UI
│       │   ├── PortalChatbot.jsx             # Voice AI & database Q&A/action chatbot
│       │   └── ProfileSettings.jsx           # Shared profile & avatar editor
│       ├── admin/
│       │   ├── AdminLogin.jsx
│       │   └── AdminDashboard.jsx            # Verification, Patients, Appointments, Audit Logs
│       ├── doctors/
│       │   ├── SignupDoctor.jsx
│       │   ├── LoginDoctor.jsx
│       │   └── DoctorDetails.jsx             # Doctor Panel (Patients, Appointments, Rx, PDFs, Vitals)
│       ├── patients/
│       │   ├── SignupPatient.jsx
│       │   ├── LoginPatient.jsx
│       │   └── PatientDetails.jsx            # Patient Panel (Care Team, Appointments, Rx, PDFs, Vitals)
│       └── css/
│           ├── Auth.css
│           ├── Chatbot.css
│           ├── Home.css
│           ├── Panel.css
│           ├── Doctor/DoctorDetails.css
│           └── Patient/PatientDetails.css
└── server/                                   # Node.js + Express Backend
    ├── index.js                              # Helmet, CORS, rate limiting, route mounting
    ├── router.js                             # Health-check route (GET /)
    ├── package.json
    ├── server.sql                            # Full PostgreSQL DDL schema
    ├── config/
    │   └── cloudinaryConfig.js               # Cloudinary SDK configuration
    ├── controllers/
    │   ├── adminController.js                # Admin auth, verification, overview, patients, appointments, audit logs, profile
    │   ├── doctorController.js               # Doctor auth, profile, PDFs, patient linking, appointments, Rx, vitals
    │   └── patientController.js              # Patient auth, profile, care team, PDFs, appointments, Rx, vitals
    ├── middleware/
    │   ├── adminMiddleware.js                # JWT verification (role: 'admin')
    │   ├── doctorMiddleware.js               # JWT verification (role: 'doctor')
    │   ├── patientMiddleware.js              # JWT verification (role: 'patient')
    │   └── passwordMiddleware.js             # Password strength validator
    ├── routes/
    │   ├── adminRoute.js                     # /admin/* endpoints
    │   ├── doctorRoute.js                    # /doctor/* endpoints
    │   └── patientRoute.js                   # /patient/* endpoints
    └── utils/
        └── db.js                             # NeonDB / PostgreSQL connection pool
```

---

## 4. Database Schema (PostgreSQL / NeonDB)

Defined in `server/server.sql`:

```mermaid
erDiagram
    Doctors ||--o{ PDFs : "uploads"
    Doctors ||--o{ DoctorPatient : "links"
    Patients ||--o{ DoctorPatient : "linked_to"
    Doctors ||--o{ Appointments : "has"
    Patients ||--o{ Appointments : "books"
    Doctors ||--o{ Prescriptions : "writes"
    Patients ||--o{ Prescriptions : "receives"
    Prescriptions ||--o{ PrescriptionMedicines : "contains"
    Patients ||--o{ PatientVitals : "tracks"
    Doctors ||--o| DoctorVerification : "verified_by"

    Doctors {
        SERIAL DoctorID PK
        VARCHAR Name
        VARCHAR Email UK
        VARCHAR PasswordHash
        VARCHAR Specialty
        VARCHAR Phone
        TEXT Address
        TEXT ProfileImage
        VARCHAR Hospital
        TEXT Bio
    }
    Patients {
        SERIAL PatientID PK
        VARCHAR Name
        VARCHAR Email UK
        VARCHAR PasswordHash
        VARCHAR Phone
        TEXT Address
        TEXT ProfileImage
        VARCHAR BloodGroup
        VARCHAR EmergencyContact
    }
    Admins {
        SERIAL AdminID PK
        VARCHAR Name
        VARCHAR Email UK
        VARCHAR PasswordHash
        VARCHAR Phone
        TEXT Address
        TEXT ProfileImage
    }
    DoctorVerification {
        SERIAL VerificationID PK
        INT DoctorID FK
        VARCHAR Status
        TEXT Notes
        TIMESTAMP ReviewedAt
    }
    DoctorPatient {
        INT DoctorID PK,FK
        INT PatientID PK,FK
    }
    PDFs {
        SERIAL PDFID PK
        INT DoctorID FK
        VARCHAR FilePath
        TIMESTAMP UploadDate
    }
    Appointments {
        SERIAL AppointmentID PK
        INT DoctorID FK
        INT PatientID FK
        DATE AppointmentDate
        VARCHAR AppointmentTime
        TEXT Reason
        VARCHAR Status
    }
    Prescriptions {
        SERIAL PrescriptionID PK
        INT DoctorID FK
        INT PatientID FK
        TEXT Diagnosis
        TEXT Notes
        TIMESTAMP CreatedAt
    }
    PrescriptionMedicines {
        SERIAL MedicineID PK
        INT PrescriptionID FK
        VARCHAR MedicineName
        VARCHAR Dosage
        VARCHAR Frequency
        VARCHAR Duration
    }
    PatientVitals {
        SERIAL VitalID PK
        INT PatientID FK
        INT DoctorID FK
        VARCHAR BloodPressure
        VARCHAR BloodSugar
        INT HeartRate
        NUMERIC WeightKg
        TIMESTAMP RecordedAt
    }
    AuditLogs {
        SERIAL LogID PK
        VARCHAR ActorRole
        INT ActorID
        VARCHAR Action
        TEXT Details
        TIMESTAMP CreatedAt
    }
```

---

## 5. Frontend Routes & Access Guards

Configured in `app/src/App.jsx` with `PublicOnlyRoute` (authenticated users visiting `/`, login, or signup routes are redirected to their active dashboard until they click **Logout**):

| Route | Component | Access | Description |
| :--- | :--- | :--- | :--- |
| `/` | `Home` | Public only | Healthcare landing page (visual mockup, features, workflow, portals, FAQ) |
| `/doctor/signup`, `/doctor/login` | `SignupDoctor`, `LoginDoctor` | Public only | Doctor registration (with live strength meter) & login |
| `/doctor/dashboard` | `DoctorDetails` | Doctor | Clinical panel: Overview, Patients (link/unlink/search/save), Appointments, Reports (PDFs), Write Rx, Vitals, Profile Settings, Voice AI |
| `/patient/signup`, `/patient/login` | `SignupPatient`, `LoginPatient` | Public only | Patient registration (with live strength meter) & login |
| `/patient/dashboard` | `PatientDetails` | Patient | Patient panel: Care Team, Appointments (book/cancel), Prescriptions (view/print), Medical Reports (PDFs), Health Vitals, Profile Settings, Voice AI |
| `/admin/login` | `AdminLogin` | Public only | Super Admin login |
| `/admin/dashboard` | `AdminDashboard` | Admin | Admin panel: Overview, Doctor Verification Queue, Registered Patients, All Appointments, Audit Logs, Profile Settings, Voice AI |

---

## 6. Backend API Endpoints

Base server runs on `process.env.PORT || 3000` (`server/index.js`).

### Health Check (`server/router.js`)
- `GET /` — Returns `{ response: "Server is up and running." }`

### Doctor Endpoints (`server/routes/doctorRoute.js`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/doctor/signup`, `/doctor/login` | Public (Rate-limited) | Registration & 1h JWT login |
| `GET` / `PUT` | `/doctor/details`, `/doctor/profile` | Doctor JWT | Fetch & update profile (name, email, specialty, phone, address, hospital, bio, photo) |
| `GET` | `/doctor/available-patients`, `/doctor/my-patients` | Doctor JWT | List unlinked and linked patients |
| `POST` | `/doctor/link-patient`, `/doctor/unlink-patient` | Doctor JWT | Manage `DoctorPatient` associations |
| `POST` / `GET` / `POST` | `/doctor/upload-pdf`, `/doctor/pdfs`, `/doctor/delete-pdf` | Doctor JWT | Upload PDFs (`<= 5 MB`) to Cloudinary, list, and delete |
| `GET` / `POST` / `POST` | `/doctor/appointments`, `/doctor/appointments`, `/doctor/appointments/status` | Doctor JWT | List, schedule, and accept/complete/cancel appointments |
| `GET` / `POST` | `/doctor/prescriptions`, `/doctor/prescriptions` | Doctor JWT | List and create digital prescriptions (`Prescriptions` + `PrescriptionMedicines` + `AuditLogs`) |
| `GET` / `POST` | `/doctor/vitals`, `/doctor/vitals` | Doctor JWT | View and record patient vitals |

### Patient Endpoints (`server/routes/patientRoute.js`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/patient/signup`, `/patient/login` | Public (Rate-limited) | Registration & 1h JWT login |
| `GET` / `PUT` | `/patient/doctor-details`, `/patient/profile` | Patient JWT | Fetch profile & linked doctors; update patient profile |
| `GET` | `/patient/pdfs` | Patient JWT | View/download PDFs uploaded by linked doctors |
| `GET` / `POST` / `POST` | `/patient/appointments`, `/patient/appointments`, `/patient/appointments/cancel` | Patient JWT | View, request, and cancel appointments |
| `GET` | `/patient/prescriptions` | Patient JWT | View prescriptions & medicine schedules |
| `GET` | `/patient/vitals` | Patient JWT | View recorded health vitals history |

### Admin Endpoints (`server/routes/adminRoute.js`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/admin/login` | Public (Rate-limited) | Admin 1h JWT login |
| `GET` | `/admin/overview` | Admin JWT | Counts of doctors, patients, appointments, prescriptions |
| `GET` | `/admin/doctors`, `/admin/patients`, `/admin/appointments` | Admin JWT | List doctors (with verification status), patients, and appointments |
| `POST` | `/admin/verify-doctor` | Admin JWT | Approve/reject doctors & write `AuditLogs` |
| `GET` | `/admin/audit-logs` | Admin JWT | Fetch latest 50 security audit events |
| `GET` / `PUT` | `/admin/profile`, `/admin/profile` | Admin JWT | Fetch & update admin profile |

---

## 7. Security & Voice AI Features

### Security Hardening
- **HTTP & API Protection**: `helmet()` security headers, `CLIENT_URL`-restricted CORS, `10kb` JSON body limit, and `express-rate-limit` (`30` requests / 15 min) on all login/signup routes.
- **File Upload Safety**: `multer` enforces `application/pdf` `fileFilter` and `5 MB` `fileSize` limit, cleans up temporary disk files in `finally`, and performs best-effort Cloudinary cleanup on delete.
- **Auth & Password Policy**: `passwordMiddleware.js` enforces 8+ characters with uppercase, lowercase, digit, and special character (mirrored live in `PasswordStrengthMeter.jsx`). `doctorMiddleware.js`, `patientMiddleware.js`, and `adminMiddleware.js` return `401` on invalid/expired tokens and verify DB existence.

### Voice AI & Interactive Demo Mode
- **MedPortal Voice AI (`PortalChatbot.jsx`)**:
  - Uses browser-native Web Speech API (`SpeechRecognition` for `🎤` voice input and `speechSynthesis` with automatic clear female voice selection and `🔊` / `🔇` toggle).
  - Answers typo-tolerant database/session questions and executes real actions by voice or text (e.g., Patient: *"Book appointment with Dr. Aarav Sharma"*; Doctor: *"Link patient Rohan Mehta"*, *"Confirm pending appointments"*; Admin: *"Approve Dr. Kabir Malhotra"*).
- **Demo Mode Credentials** (available on `/doctor/login`, `/patient/login`, `/admin/login` with `localStorage` persistence):
  - **Doctor**: `doctor.demo@medportal.com` / `Doctor@1234`
  - **Patient**: `patient.demo@medportal.com` / `Patient@1234`
  - **Admin**: `admin.demo@medportal.com` / `Admin@1234`

---

## 8. Environment Variables & Running Locally

### Server Environment (`server/.env`)
```env
PORT=3000
CLIENT_URL=http://localhost:5173

PGHOST=
PGDATABASE=
PGUSER=
PGPASSWORD=
ENDPOINT_ID=

JWT_SECRET=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### Frontend Environment (`app/.env`, optional)
```env
VITE_API_URL=http://localhost:3000
```

### Local Development Commands
```bash
# Backend (http://localhost:3000)
cd server && npm install && npm start

# Frontend (http://localhost:5173)
cd app && npm install && npm run dev
```
