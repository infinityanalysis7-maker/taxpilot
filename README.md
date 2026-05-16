
# TaxPilot Protocol - Architecture Overview

TaxPilot is a high-fidelity SaaS architecture for Indian tax compliance. It uses a "Mission Control" philosophy with absolute data isolation and AI-resilient workflows.

## 🛠 Backend Architecture (Firebase Ecosystem)

We use Firebase because it is the industry standard for secure, real-time applications and integrates natively with Google's Gemini AI.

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

### 3. Monitoring Your Fleet (Admin Access)
As the platform owner, you can manage all users and data via the **Firebase Console**:
1. **User Management**: Visit the 'Authentication' tab to see who has signed up.
2. **Data Inspection**: Visit the 'Firestore Database' tab to see all records created by your users.
3. **AI Keys**: Your Gemini API keys are secured in the environment variables and never exposed to the client.

### 4. Service Layer (The Workers)
Business logic is extracted into modular services (`src/services/`) to prevent UI debt:
- `invoice-service.ts`: Handles GST math and ledger writes.
- `user-service.ts`: Syncs business identity.
- `activity-service.ts`: Records every critical system interaction.
- `client-service.ts`: Manages multi-entity portfolios.

---
© 2024 TAXPILOT PROTOCOL • SECURE MISSION TERMINAL
