
# TaxPilot Protocol - Architecture Overview

TaxPilot is a high-fidelity SaaS architecture for Indian tax compliance. It uses a "Mission Control" philosophy with absolute data isolation and AI-resilient workflows.

## 🛠 Backend Architecture (Firebase Ecosystem)

We use Firebase because it is the industry standard for secure, real-time applications and integrates natively with Google's Gemini AI.

### 1. Authentication (The Bouncer)
- **Provider**: Firebase Authentication.
- **Methods**: Google OAuth & Email/Password.
- **Environment Setup**: Ensure `NEXT_PUBLIC_FIREBASE_API_KEY` and other variables are set in your deployment environment.
- **Authorized Domains**: You must add your preview/production URL to the "Authorized Domains" list in the Firebase Console.

### 2. Database Structure (The Filing Cabinet)
We use a **Multi-Tenant Firestore** hierarchy. Every user has an isolated "Orbit" (Root Document):
- `/users/{userId}`: Business Profile.
- `/users/{userId}/invoices`: Sales Ledger.
- `/users/{userId}/expenses`: ITC/Purchase Nodes.
- `/users/{userId}/clients`: Managed Entity Portfolio.
- `/users/{userId}/activityLog`: Immutable Audit Trail.

### 3. Service Layer (The Workers)
Business logic is extracted into modular services (`src/services/`) to prevent UI debt:
- `invoice-service.ts`: Handles GST math and ledger writes.
- `user-service.ts`: Syncs business identity.
- `activity-service.ts`: Records every critical system interaction.

---
© 2024 TAXPILOT PROTOCOL • SECURE MISSION TERMINAL
