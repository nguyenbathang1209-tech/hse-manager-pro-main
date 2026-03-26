# HSE Manager Pro - Comprehensive API Documentation

## Overview

HSE Manager Pro is a production-ready Health, Safety & Environment management system built with tRPC, React 19, Express 4, and MySQL/TiDB. This document provides complete API reference for all modules.

---

## Core Modules

### 1. Incidents Management (`/api/trpc/incidents`)

**Create Incident**
```typescript
POST /api/trpc/incidents.create
{
  "title": "Chemical spill in warehouse",
  "description": "Small chemical spill detected",
  "location": "Warehouse A",
  "severity": "high",
  "type": "spill",
  "reportedBy": "John Doe",
  "reportedDate": "2026-03-25T10:00:00Z"
}

Response:
{
  "success": true,
  "code": "INC-1711353600000"
}
```

**List Incidents**
```typescript
GET /api/trpc/incidents.list?severity=high&status=open&limit=50&offset=0

Response:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "code": "INC-001",
      "title": "Chemical spill",
      "severity": "high",
      "status": "open",
      "createdAt": "2026-03-25T10:00:00Z"
    }
  ]
}
```

**Update Incident**
```typescript
POST /api/trpc/incidents.update
{
  "id": 1,
  "status": "investigating",
  "severity": "critical"
}
```

**Delete Incident**
```typescript
POST /api/trpc/incidents.delete
{
  "id": 1
}
```

---

### 2. Risk Management (`/api/trpc/risks`)

**Create Risk**
```typescript
POST /api/trpc/risks.create
{
  "title": "Equipment failure",
  "description": "Potential equipment failure risk",
  "area": "Production Floor",
  "likelihood": 3,
  "severity": 4,
  "controlMeasures": "Regular maintenance schedule"
}

Response:
{
  "success": true,
  "code": "RISK-1711353600000",
  "riskScore": 12,
  "riskLevel": "high"
}
```

**Risk Matrix (5x5)**
- Likelihood: 1-5 (Rare to Almost Certain)
- Severity: 1-5 (Negligible to Catastrophic)
- Risk Score: Likelihood × Severity (1-25)
- Risk Level: Low (1-3), Medium (4-9), High (10-15), Critical (16-25)

**List Risks**
```typescript
GET /api/trpc/risks.list?riskLevel=high&limit=50

Response:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "code": "RISK-001",
      "title": "Equipment failure",
      "riskScore": 12,
      "riskLevel": "high",
      "status": "open"
    }
  ]
}
```

---

### 3. Corrective & Preventive Actions (`/api/trpc/actions`)

**Create Action**
```typescript
POST /api/trpc/actions.create
{
  "title": "Install safety guards",
  "description": "Install guards on all machinery",
  "source": "incident",
  "sourceId": 1,
  "assignedTo": 5,
  "dueDate": "2026-04-25",
  "priority": "high"
}

Response:
{
  "success": true,
  "code": "ACT-1711353600000"
}
```

**Action Status Workflow**
- `open` → `in_progress` → `overdue` → `closed`
- Automatic overdue detection based on dueDate

**Update Action Status**
```typescript
POST /api/trpc/actions.updateStatus
{
  "id": 1,
  "status": "in_progress"
}
```

**Verify Action**
```typescript
POST /api/trpc/actions.verify
{
  "id": 1,
  "evidenceUrl": "https://example.com/evidence.pdf",
  "verificationNotes": "All guards installed and tested"
}
```

---

### 4. Notifications & Alerts (`/api/trpc/notifications`)

**Create Notification**
```typescript
POST /api/trpc/notifications.create
{
  "type": "action_overdue",
  "title": "Action Overdue",
  "content": "Action ACT-001 is 5 days overdue",
  "priority": "high",
  "relatedEntity": "action",
  "relatedId": 1
}
```

**Notification Types**
- `new_incident` - New incident reported
- `high_risk_alert` - High/Critical risk identified
- `action_overdue` - Action passed due date
- `report_deadline` - Report deadline approaching
- `compliance_violation` - Compliance issue detected
- `daily_summary` - Daily HSE metrics
- `inspection_finding` - Inspection finding reported
- `verification_complete` - Action verification completed

**List Notifications**
```typescript
GET /api/trpc/notifications.list?priority=high&limit=50

Response:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "type": "action_overdue",
      "title": "Action Overdue",
      "priority": "high",
      "read": false,
      "createdAt": "2026-03-25T10:00:00Z"
    }
  ]
}
```

---

### 5. Documents & SOPs (`/api/trpc/documents`)

**Upload Document**
```typescript
POST /api/trpc/documents.create
{
  "name": "Safety Procedure",
  "category": "SOP",
  "fileData": "base64_encoded_file",
  "fileName": "safety_procedure.pdf",
  "mimeType": "application/pdf",
  "effectiveDate": "2026-03-25"
}

Response:
{
  "success": true,
  "code": "DOC-1711353600000"
}
```

**Document Categories**
- SOP (Standard Operating Procedure)
- Policy
- Procedure
- Work Instruction
- Form
- Report

**List Documents**
```typescript
GET /api/trpc/documents.list?category=SOP&limit=50

Response:
{
  "success": true,
  "data": [
    {
      "id": 1,
      "code": "DOC-001",
      "name": "Safety Procedure",
      "category": "SOP",
      "version": "1.0",
      "status": "active",
      "fileUrl": "https://cdn.../file.pdf"
    }
  ]
}
```

---

### 6. Reports (`/api/trpc/reports`)

**Create Report**
```typescript
POST /api/trpc/reports.create
{
  "title": "Daily HSE Report",
  "type": "daily",
  "period": "2026-03-25",
  "dueDate": "2026-03-26"
}

Response:
{
  "success": true,
  "code": "RPT-1711353600000"
}
```

**Report Types**
- `daily` - Daily HSE summary
- `weekly` - Weekly metrics and trends
- `monthly` - Monthly comprehensive report

**Report Status**
- `draft` - Being prepared
- `submitted` - Submitted for review
- `completed` - Finalized and approved

**Submit Report**
```typescript
POST /api/trpc/reports.submit
{
  "id": 1
}
```

---

### 7. Legal Compliance & Regulations (`/api/trpc/regulations`)

**Add Regulation**
```typescript
POST /api/trpc/regulations.create
{
  "title": "ISO 45001:2018",
  "regulationCode": "ISO-45001",
  "category": "ISO",
  "effectiveDate": "2026-03-25"
}

Response:
{
  "success": true,
  "code": "REG-1711353600000"
}
```

**Regulation Categories**
- ISO (ISO Standards)
- National (National Laws)
- Local (Local Regulations)
- Industry (Industry Standards)

**Compliance Status**
- `compliant` - Fully compliant
- `non_compliant` - Non-compliant
- `partial` - Partially compliant
- `under_review` - Under review

---

### 8. Budget Management (`/api/trpc/budgets`)

**Create Budget**
```typescript
POST /api/trpc/budgets.create
{
  "title": "PPE Budget 2026",
  "category": "PPE",
  "plannedAmount": 50000,
  "currency": "USD",
  "fiscalYear": "2026"
}

Response:
{
  "success": true,
  "code": "BDG-1711353600000"
}
```

**Budget Categories**
- Equipment
- Training
- PPE (Personal Protective Equipment)
- Safety Systems
- Other

**Update Budget Actual Amount**
```typescript
POST /api/trpc/budgets.updateActual
{
  "id": 1,
  "actualAmount": 25000,
  "status": "in_progress"
}
```

---

### 9. Inspections & Audits (`/api/trpc/inspections`)

**Create Inspection**
```typescript
POST /api/trpc/inspections.create
{
  "title": "Monthly Safety Inspection",
  "area": "Factory Floor",
  "type": "inspection",
  "inspectionDate": "2026-03-25"
}

Response:
{
  "success": true,
  "code": "INS-1711353600000"
}
```

**Inspection Types**
- `inspection` - Regular inspection
- `audit` - Formal audit
- `walkthrough` - Quick walkthrough

**Add Inspection Findings**
```typescript
POST /api/trpc/inspections.addFindings
{
  "id": 1,
  "findings": [
    "Missing safety signs in area A",
    "Equipment maintenance overdue",
    "PPE storage not organized"
  ]
}
```

**Approve Inspection**
```typescript
POST /api/trpc/inspections.approve
{
  "id": 1
}
```

---

### 10. Training Management (`/api/trpc/trainings`)

**Create Training**
```typescript
POST /api/trpc/trainings.create
{
  "name": "Safety Induction",
  "trainer": "John Doe",
  "trainingDate": "2026-04-01",
  "duration": 8,
  "location": "Training Room A",
  "certificateExpiry": 365
}

Response:
{
  "success": true,
  "code": "TRN-1711353600000"
}
```

**Add Training Participant**
```typescript
POST /api/trpc/trainings.addParticipant
{
  "trainingId": 1,
  "userId": 5
}
```

**Complete Training Participant**
```typescript
POST /api/trpc/trainings.completeParticipant
{
  "participantId": 1,
  "score": 95
}
```

---

### 11. AI Analysis (`/api/trpc/ai`)

**Analyze Incident**
```typescript
POST /api/trpc/ai.analyzeIncident
{
  "incidentDescription": "Chemical spill in warehouse due to equipment failure"
}

Response:
{
  "success": true,
  "analysis": {
    "rootCauses": ["Equipment maintenance overdue", "Lack of containment"],
    "whyAnalysis": ["Why 1: ...", "Why 2: ...", ...],
    "correctiveActions": ["Install new equipment", "Implement maintenance schedule"],
    "riskAssessment": "High risk if not addressed",
    "safetyRecommendations": ["Install spill containment", "Train staff on procedures"]
  }
}
```

---

## Authentication

All endpoints require authentication via Manus OAuth. Session is maintained via HTTP-only cookie.

**Login URL:**
```
GET /api/oauth/callback?code=<oauth_code>&state=<state>
```

**Logout:**
```typescript
POST /api/trpc/auth.logout
```

**Get Current User:**
```typescript
GET /api/trpc/auth.me

Response:
{
  "user": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "admin"
  }
}
```

---

## Error Handling

All API responses follow standard format:

**Success Response:**
```json
{
  "success": true,
  "data": {...}
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message"
}
```

**Common Error Codes:**
- `UNAUTHORIZED` (401) - Authentication required
- `FORBIDDEN` (403) - Insufficient permissions
- `NOT_FOUND` (404) - Resource not found
- `VALIDATION_ERROR` (400) - Invalid input
- `INTERNAL_ERROR` (500) - Server error

---

## Testing

### Run All Tests
```bash
pnpm test
```

### Run Specific Test Suite
```bash
pnpm test server/routers/incidents.test.ts
```

### Test Coverage
- 197 total tests
- All CRUD operations covered
- Error handling tested
- Data integrity validated

---

## Database Schema

### Key Tables
- `users` - User accounts and roles
- `incidents` - Incident reports
- `risks` - Risk assessments
- `actions` - Corrective/Preventive actions
- `notifications` - System notifications
- `documents` - SOP and HSE documents
- `reports` - HSE reports
- `regulations` - Legal compliance tracking
- `budgets` - Budget tracking
- `inspections` - Inspection records
- `trainings` - Training courses
- `trainingParticipants` - Training attendance

---

## Best Practices

1. **Always validate input** - Use Zod schemas
2. **Handle errors gracefully** - Provide meaningful error messages
3. **Use transactions** - For multi-step operations
4. **Log important events** - For audit trails
5. **Cache frequently accessed data** - For performance
6. **Implement rate limiting** - To prevent abuse
7. **Secure sensitive data** - Use encryption where needed

---

## Support & Documentation

For more information:
- GitHub: [HSE Manager Pro Repository]
- Issues: [GitHub Issues]
- Documentation: [Full Documentation]

