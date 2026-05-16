
# TaxPilot Protocol - Architecture Overview

TaxPilot is a high-fidelity SaaS architecture for Indian tax compliance. It uses a "Mission Control" philosophy with absolute data isolation and AI-resilient workflows.

## 🛠 Backend Architecture

### 1. Authentication (The Bouncer)
- **Provider**: Firebase Authentication.
- **Methods**: Google OAuth & Email/Password.
- **Security**: Tokens are securely managed by the Firebase SDK and persisted in IndexedDB.
- **Auth Guard**: Implemented in `src/app/dashboard/layout.tsx`. It intercepts unauthorized probes and redirects to the login terminal.

### 2. Database Structure (The Filing Cabinet)
We use a **Multi-Tenant Firestore** hierarchy. Every user has an isolated "Orbit" (Root Document):
- `/users/{userId}`: Business Profile.
- `/users/{userId}/invoices`: Sales Ledger.
- `/users/{userId}/expenses`: ITC/Purchase Nodes.
- `/users/{userId}/clients`: Managed Entity Portfolio.
- `/users/{userId}/activityLog`: Immutable Audit Trail.
- `/users/{userId}/ewaybills`: Logistics Nodes.

### 3. Service Layer (The Workers)
Business logic is extracted into modular services (`src/services/`) to prevent UI debt:
- `invoice-service.ts`: Handles GST math and ledger writes.
- `user-service.ts`: Syncs business identity.
- `activity-service.ts`: Records every critical system interaction.
- `client-service.ts`: Manages multi-entity portfolios.

### 4. AI Intelligence (The Brain)
Powered by **Genkit v1.x** and **Gemini 2.5 Flash**:
- **Flows**: `processReceipt` (OCR), `findHsnCode` (Legal Lookup), `generateAuditSummary` (Narrative).
- **Resilience**: Integrated "Free-Tier" handlers that manage API rate limits gracefully.

## 📡 Deployment & Environment
- **Hosting**: Optimized for **Firebase App Hosting**.
- **Env Variables**:
  - `NEXT_PUBLIC_FIREBASE_...`: Client-side SDK config.
  - `GOOGLE_GENAI_API_KEY`: Server-side AI key (Never exposed to client).

## 🚀 Status: Production vs. Placeholder

| Feature | Status | Detail |
| :--- | :--- | :--- |
| **Authentication** | ✅ PRODUCTION | Real sessions, secure persistence, and password resets. |
| **Data Storage** | ✅ PRODUCTION | Real-time Firestore sync with multi-tenant isolation. |
| **Audit Trail** | ✅ PRODUCTION | Immutable activity logging for every critical action. |
| **AI Advisor** | ✅ PRODUCTION | Real-time chat with session persistence and error handling. |
| **OCR Scanner** | ✅ PRODUCTION | Real extraction of data from image URIs. |
| **PDF Generation** | ⚠️ PLACEHOLDER | Uses `window.print()` (Requires server-side PDF worker for enterprise scale). |
| **GST Filing** | ⚠️ PLACEHOLDER | Calculates data perfectly, but actual submission to GSTN requires E-Sign/API integration. |
| **E-Way Bills** | ✅ PRODUCTION | Generates valid internal tracking numbers and stores metadata. |

---
© 2024 TAXPILOT PROTOCOL • SECURE MISSION TERMINAL
