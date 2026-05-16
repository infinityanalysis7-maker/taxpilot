
# TaxPilot Protocol - Architecture Overview

TaxPilot is a high-fidelity SaaS architecture for Indian tax compliance. It uses a "Mission Control" philosophy with absolute data isolation, statutory accuracy, and AI-resilient workflows.

## 🚀 Vision
To eliminate statutory risks for Indian businesses and CA firms by providing an AI-powered autopilot for GST, Income Tax, and Payroll.

## 🛠 Tech Stack
- **Framework**: Next.js 15.5.9 (App Router)
- **Database**: Firestore (Multi-tenant scoped)
- **Auth**: Firebase Authentication (Google & Email)
- **AI**: Genkit + Gemini (OCR, TTS, NLP)
- **Styling**: Tailwind CSS + Shadcn UI (Professional Dark Theme)

## 🏢 Architecture & Security

### 1. Multi-Tenant Data Isolation
Every user operates in a private "Orbit" (Root Document):
- `/users/{userId}`: Business Identity Node.
- `/users/{userId}/invoices`: Sales Ledger (Rule 46 compliant).
- `/users/{userId}/expenses`: ITC Purchase Ledger (OCR Integrated).
- `/users/{userId}/payroll`: Statutory EPF/ESI records.
- `/users/{userId}/activityLog`: Immutable system-wide audit trail.

### 2. Statutory Logic (FY 2025-26)
- **Dynamic Fiscal Years**: Automated FY/AY calculation based on current date.
- **Accuracy Engine**: Strict GSTIN regex validation and AI-driven HSN/SAC code classification.
- **Audit Trails**: Every data mutation emits a record to the activity log, ensuring "Million-Dollar" trust levels.

### 3. Service Layer
Business logic is extracted into modular services (`src/services/`) to prevent UI debt:
- `invoice-service.ts`: Handles GST math and Rule 46 formatting.
- `user-service.ts`: Syncs enterprise identity.
- `activity-service.ts`: Records critical system interactions.
- `expense-service.ts`: Manages ITC claims and OCR metadata.

## 📋 Compliance Checklist
- [x] Absolute Data Isolation (Firestore Security Rules)
- [x] Statutory Accuracy (FY 25-26 Slabs)
- [x] Audit Readiness (Immutable Activity Logs)
- [x] AI-Powered Guidance (Tax Advisor)

---
© 2024 TAXPILOT PROTOCOL • ENTERPRISE COMPLIANCE TERMINAL
