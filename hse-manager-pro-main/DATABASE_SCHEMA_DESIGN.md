# Database Schema Design - Risk-Driven HSE Management System

**Version:** 2.0  
**Date:** 2025-03-23  
**Author:** HSE Architecture Team

---

## Objective

Design a scalable database schema supporting:
- Dynamic Risk Management with configurable risk matrices
- Full incident lifecycle management
- Corrective Action (CAPA) system with escalation
- Inspection & audit workflows
- Permit to Work (PTW) system
- Training & competency tracking
- Real-time notifications
- Complete audit trail

---

## Core Tables & Relationships

### 1. Organizations & Locations

**organizations** table:
- id (UUID, PK)
- name, code, country, industry
- status (active/inactive)
- created_at, updated_at

**locations** table:
- id (UUID, PK)
- org_id (FK to organizations)
- name, code, type (office/workshop/warehouse/production/storage)
- parent_location_id (self-referencing for hierarchy)
- status

**departments** table:
- id (UUID, PK)
- org_id (FK)
- name, code, manager_id
- status

### 2. Users & Roles (RBAC)

**users** table:
- id (UUID, PK)
- org_id (FK)
- email, name, phone
- department_id (FK)
- role_id (FK)
- status (active/inactive/suspended)
- last_login, created_at

**roles** table:
- id (UUID, PK)
- org_id (FK)
- name (Worker, Supervisor, HSE Officer, HSE Manager, Admin)
- permissions (JSON array)
- status

### 3. Risk Management

**risks** table:
- id (UUID, PK)
- org_id (FK), code, title, description
- location_id (FK), activity_process, hazard
- likelihood_score (1-5), severity_score (1-5)
- initial_risk_score (calculated)
- control_measures, residual_likelihood_score, residual_severity_score
- residual_risk_score (calculated)
- status (identified/assessed/controlled/monitored/closed)
- owner_id, responsible_id (FK to users)
- identified_date, review_date, next_review_date, closed_date
- created_by, created_at, updated_by, updated_at

**risk_matrices** table:
- id (UUID, PK)
- org_id (FK), name
- likelihood_levels (JSON), severity_levels (JSON)
- risk_levels (JSON with colors)
- is_default (boolean)

**risk_attachments** table:
- id (UUID, PK)
- risk_id (FK), file_name, file_path, file_type
- uploaded_by (FK), uploaded_at

### 4. Incident Management

**incidents** table:
- id (UUID, PK)
- org_id (FK), code
- type (near_miss/unsafe_act/unsafe_condition/incident/accident)
- severity (minor/serious/critical/fatal)
- title, description
- location_id (FK)
- time_occurred (TIMESTAMP)
- reported_by_id (FK), affected_persons (JSON), witnesses (JSON)
- related_risk_id (FK to risks) - CRITICAL LINK
- status (reported/investigating/action_required/closed)
- workflow_id (FK to workflows)
- investigation_completed_date, investigator_id (FK)
- reported_date, closed_date
- created_by, created_at, updated_at

**root_cause_analyses** table:
- id (UUID, PK)
- incident_id (FK), method (5_why/8d/other)
- analysis_data (JSON), completed_date
- completed_by (FK)

### 5. Corrective Action (CAPA)

**actions** table:
- id (UUID, PK)
- org_id (FK), code
- title, description
- source (incident_id FK / inspection_id FK / risk_id FK)
- assigned_to (FK to users)
- due_date, target_completion_date
- status (open/in_progress/overdue/closed)
- workflow_id (FK)
- priority (low/medium/high/critical)
- created_date, closed_date
- created_by, created_at, updated_at

**action_escalations** table:
- id (UUID, PK)
- action_id (FK)
- escalated_to (FK to users)
- escalation_level (1/2/3)
- escalation_date
- reason

### 6. Inspection & Audit

**inspections** table:
- id (UUID, PK)
- org_id (FK), code
- type (internal/external/compliance)
- location_id (FK)
- scheduled_date, actual_date
- inspector_id (FK), scope (TEXT)
- status (planned/in_progress/completed/closed)
- checklist_template_id (FK)
- score (numeric)
- findings_count
- created_at, updated_at

**inspection_checklists** table:
- id (UUID, PK)
- inspection_id (FK)
- item_id (FK to checklist_items)
- status (ok/not_ok/na)
- notes, evidence_file
- checked_by (FK)

**checklist_items** table:
- id (UUID, PK)
- org_id (FK)
- template_id (FK)
- question (TEXT)
- category (TEXT)
- required (boolean)
- order_seq (INT)

**inspection_findings** table:
- id (UUID, PK)
- inspection_id (FK)
- description (TEXT)
- severity (minor/major/critical)
- location_id (FK)
- can_convert_to_action (boolean)
- action_id (FK) - if converted to CAPA

### 7. Permit to Work (PTW)

**permits** table:
- id (UUID, PK)
- org_id (FK), code
- type (hot_work/confined_space/electrical_work/other)
- location_id (FK)
- requested_by (FK), approved_by (FK)
- start_date, end_date
- duration_hours
- status (draft/submitted/approved/in_progress/completed/cancelled)
- workflow_id (FK)
- risk_assessment (JSON)
- precautions (JSON)
- created_at, updated_at

**permit_approvals** table:
- id (UUID, PK)
- permit_id (FK)
- approver_id (FK)
- approval_level (1/2/3)
- status (pending/approved/rejected)
- comments (TEXT)
- approval_date

### 8. Training & Competency

**training_records** table:
- id (UUID, PK)
- org_id (FK)
- user_id (FK)
- training_type (HSE_INDUCTION/CONFINED_SPACE/HOT_WORK/FIRST_AID/OTHER)
- training_date
- expiry_date
- certificate_number
- trainer_id (FK)
- status (completed/expired/pending)
- certificate_file_path
- created_at

**training_alerts** table:
- id (UUID, PK)
- training_record_id (FK)
- alert_type (30_days/7_days/expired)
- alert_date
- notified (boolean)

### 9. Workflows (Configurable)

**workflows** table:
- id (UUID, PK)
- org_id (FK)
- name (incident_workflow/action_workflow/permit_workflow)
- states (JSON array: [reported, investigating, action_required, closed])
- transitions (JSON: {from_state -> [to_states]})
- rules (JSON: conditions for transitions)
- created_at

**workflow_transitions** table:
- id (UUID, PK)
- workflow_id (FK)
- from_state (VARCHAR)
- to_state (VARCHAR)
- required_role (FK to roles)
- required_fields (JSON)
- auto_notification (boolean)

### 10. Notifications & Alerts

**notifications** table:
- id (UUID, PK)
- org_id (FK)
- user_id (FK)
- type (incident/action_overdue/high_risk/training_expiry/permit_approval)
- title, message
- related_entity_id (incident_id/action_id/risk_id/training_record_id)
- status (unread/read/archived)
- created_at
- read_at

**notification_channels** table:
- id (UUID, PK)
- org_id (FK)
- type (email/web/webhook)
- config (JSON: email address, webhook URL, etc.)
- is_active (boolean)

### 11. Audit Trail

**audit_logs** table:
- id (UUID, PK)
- org_id (FK)
- user_id (FK)
- action (create/update/delete)
- entity_type (incident/risk/action/permit)
- entity_id (UUID)
- old_values (JSON)
- new_values (JSON)
- timestamp (TIMESTAMP)
- ip_address
- user_agent

---

## Key Relationships (Data Flow)

```
Risk → Incident → Root Cause Analysis → Action → Verification
       ↓
    Inspection → Finding → Action
       ↓
    Permit to Work → Approval → Execution → Verification
       ↓
    Training → Alert → Completion
```

---

## Workflow State Machines

### Incident Workflow
States: reported → investigating → action_required → closed

### Action Workflow
States: open → in_progress → overdue → closed

### Permit Workflow
States: draft → submitted → approved → in_progress → completed

---

## Indexes (Performance)

- incidents(org_id, status, created_at)
- risks(org_id, status, residual_risk_score)
- actions(org_id, status, due_date)
- users(org_id, email)
- audit_logs(org_id, entity_type, timestamp)

---

## Multi-Tenancy

All tables include org_id (FK) for complete data isolation per organization.
