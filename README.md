# TaxPilot - AI-Powered Compliance Orbit

TaxPilot is a production-grade, multi-million dollar SaaS architecture designed for Indian GST, ITR, and Payroll compliance. It leverages a "Mission Control" philosophy with a high-fidelity "New World" aesthetic.

## 🚀 Backend Architecture

### 1. Authentication Provider (The Bouncer)
- **Service**: Firebase Authentication.
- **Methods**: Google OAuth 2.0 and Email/Password.
- **Session Management**: Automatically handled by the Firebase SDK via IndexedDB persistence. Sessions remain active across refreshes and deep-linked navigation.
- **Auth Guard**: Implemented at the `layout.tsx` level using the `useUser()` hook to intercept unauthorized probes.

### 2. Database Structure (The Filing Cabinet)
- **Service**: Cloud Firestore (NoSQL).
- **Data Model**: Multi-tenant isolation using a path-based hierarchy:
  - `/users/{userId}`: Primary Identity Node (Profile).
  - `/users/{userId}/invoices/{id}`: GST Ledger Manifests.
  - `/users/{userId}/expenses/{id}`: ITC Receipt Scans.
  - `/users/{userId}/activityLog/{id}`: Enterprise Audit Trail.
- **Schema Integrity**: Driven by `docs/backend.json` blueprints and enforced via Zod validation in the service layer.

### 3. Modular Services (The Workers)
Located in `src/services/`, these modules abstract business logic from the UI:
- `invoice-service.ts`: Handles GST computation and ledger writes.
- `expense-service.ts`: Manages ITC data lifecycle.
- `user-service.ts`: Synchronizes business identity across the network.
- `activity-service.ts`: Records every critical system interaction for auditing.

### 4. AI Intelligence Hub (Genkit)
- **Framework**: Genkit v1.x with Google Gemini.
- **Abstraction**: Logic is isolated in `src/ai/flows/` using Next.js Server Actions (`'use server'`).
- **Resilience**: Integrated "Free-Tier" error handling to manage API rate limits gracefully without crashing the UI.

### 5. Environment & Deployment
- **Config**: Firebase config keys are managed via `.env` (Client-side prefixed with `NEXT_PUBLIC_`).
- **Deployment**: Optimized for **Firebase App Hosting** (`apphosting.yaml`), supporting scalable Next.js 15 App Router features.

## 🛠 Tech Stack
- **Framework**: Next.js 15 (Turbopack)
- **UI**: Tailwind CSS, ShadCN UI, Recharts (3D Cinematic Aesthetic)
- **Backend**: Firebase (Auth, Firestore)
- **AI**: Genkit + Google Gemini 2.5 Flash
- **Validation**: Zod (Type-safe input/output)

## 📡 Frontend-Backend Connectivity
The frontend maintains a real-time "Sync" with the backend using specialized hooks:
- `useCollection()`: Real-time streams for lists (Invoices, Expenses).
- `useDoc()`: Single-node listeners for profiles and settings.
- `errorEmitter`: A centralized events bus that catches and displays "Permission Denied" errors from the database.

---
© 2024 TAXPILOT PROTOCOL • SECURE MISSION TERMINAL
