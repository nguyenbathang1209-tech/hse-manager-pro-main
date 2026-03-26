# HSE Manager Pro - Testing Guide

**Last Updated:** March 25, 2026  
**Status:** ✅ Production Ready - All CRUD operations fully functional

---

## 📋 Quick Start

### Prerequisites
- Node.js 22+
- pnpm 10+
- MySQL/TiDB database
- Environment variables configured

### Run Development Server
```bash
cd /home/ubuntu/hse-manager-pro
pnpm install
pnpm db:push          # Sync database schema
pnpm dev              # Start dev server on http://localhost:3000
```

### Run Unit Tests
```bash
pnpm test             # Run all vitest tests
pnpm test --watch     # Watch mode for development
```

---

## 🧪 Unit Tests

### Test Coverage
- **60 Total Tests** - All passing ✅
  - 28 Incidents CRUD tests
  - 31 Risks CRUD tests
  - 1 Authentication test

### Test Files
```
server/routers/incidents.test.ts    # Incident CRUD & validation
server/routers/risks.test.ts        # Risk CRUD & 5x5 matrix
server/auth.logout.test.ts          # Authentication
```

### Run Tests
```bash
# Run all tests
pnpm test

# Run specific test file
pnpm test server/routers/incidents.test.ts

# Watch mode
pnpm test --watch

# With coverage
pnpm test --coverage
```

---

## 🔌 API Testing

### Base URL
```
http://localhost:3000/api/trpc
```

### Authentication
All endpoints require authentication via Manus OAuth. The session cookie is automatically set after login.

---

## 📝 Incident Management API

### 1. Create Incident

**Endpoint:** `POST /api/trpc/incidents.create`

**Request Body:**
```json
{
  "code": "INC-20250325-ABC123",
  "title": "Worker fell from height",
  "description": "Worker fell from 2 meters without harness",
  "type": "accident",
  "severity": "critical",
  "location": "Warehouse A",
  "affectedPersons": 1,
  "witnesses": "Supervisor A, Witness B"
}
```

**Valid Types:**
- `near_miss` - Gần như tai nạn
- `unsafe_act` - Hành động không an toàn
- `unsafe_condition` - Điều kiện không an toàn
- `incident` - Sự cố
- `accident` - Tai nạn

**Valid Severities:**
- `low` - Thấp
- `medium` - Trung bình
- `high` - Cao
- `critical` - Rất cao

**Response:**
```json
{
  "id": 1,
  "code": "INC-20250325-ABC123",
  "title": "Worker fell from height",
  "description": "Worker fell from 2 meters without harness",
  "type": "accident",
  "severity": "critical",
  "status": "reported",
  "location": "Warehouse A",
  "reportedBy": 1,
  "reportedDate": "2026-03-25T01:15:00.000Z",
  "affectedPersons": 1,
  "witnesses": "Supervisor A, Witness B",
  "createdAt": "2026-03-25T01:15:00.000Z",
  "updatedAt": "2026-03-25T01:15:00.000Z"
}
```

### 2. List All Incidents

**Endpoint:** `GET /api/trpc/incidents.list`

**Response:**
```json
[
  {
    "id": 1,
    "code": "INC-001",
    "title": "Incident 1",
    "type": "incident",
    "severity": "high",
    "status": "reported",
    ...
  },
  {
    "id": 2,
    "code": "INC-002",
    "title": "Incident 2",
    "type": "accident",
    "severity": "critical",
    "status": "investigating",
    ...
  }
]
```

### 3. Get Incident by ID

**Endpoint:** `GET /api/trpc/incidents.get`

**Query Parameters:**
```json
{
  "id": 1
}
```

**Response:**
```json
{
  "id": 1,
  "code": "INC-001",
  "title": "Incident 1",
  ...
}
```

### 4. Update Incident

**Endpoint:** `POST /api/trpc/incidents.update`

**Request Body:**
```json
{
  "id": 1,
  "title": "Updated Title",
  "description": "Updated description",
  "severity": "high",
  "status": "investigating",
  "rootCause": "Equipment failure due to lack of maintenance",
  "rootCauseMethod": "5why"
}
```

**Valid Status Transitions:**
- `reported` → `investigating`, `closed`
- `investigating` → `action_required`, `closed`
- `action_required` → `closed`
- `closed` → (no transitions)

**Response:**
```json
{
  "id": 1,
  "code": "INC-001",
  "title": "Updated Title",
  "status": "investigating",
  ...
}
```

### 5. Delete Incident

**Endpoint:** `POST /api/trpc/incidents.delete`

**Request Body:**
```json
{
  "id": 1
}
```

**Response:**
```json
{
  "success": true
}
```

---

## 📊 Risk Management API

### 1. Create Risk

**Endpoint:** `POST /api/trpc/risks.create`

**Request Body:**
```json
{
  "code": "RISK-20250325-XYZ789",
  "title": "Fall from height",
  "hazard": "No guardrails on platform",
  "description": "Platform at 5 meters without protective barriers",
  "location": "Warehouse A, Section 3",
  "activity": "Material handling",
  "likelihood": 4,
  "severity": 5,
  "controlMeasures": "Install guardrails, Provide safety harness"
}
```

**Likelihood Scale (1-5):**
- 1 = Rất hiếm (Very rare)
- 2 = Hiếm (Rare)
- 3 = Trung bình (Medium)
- 4 = Thường xuyên (Frequent)
- 5 = Rất thường xuyên (Very frequent)

**Severity Scale (1-5):**
- 1 = Rất nhẹ (Very minor)
- 2 = Nhẹ (Minor)
- 3 = Trung bình (Moderate)
- 4 = Nặng (Severe)
- 5 = Rất nặng (Very severe)

**Risk Score Calculation (5x5 Matrix):**
```
Score = Likelihood × Severity

Score Range | Risk Level
1-4         | Low (Xanh)
5-8         | Medium (Vàng)
9-15        | High (Cam)
16-25       | Very High (Đỏ)
```

**Response:**
```json
{
  "id": 1,
  "code": "RISK-20250325-XYZ789",
  "title": "Fall from height",
  "hazard": "No guardrails on platform",
  "likelihood": 4,
  "severity": 5,
  "initialRiskScore": 20,
  "riskLevel": "very_high",
  "status": "identified",
  "owner": 1,
  "createdAt": "2026-03-25T01:15:00.000Z",
  "updatedAt": "2026-03-25T01:15:00.000Z"
}
```

### 2. List All Risks

**Endpoint:** `GET /api/trpc/risks.list`

**Response:**
```json
[
  {
    "id": 1,
    "code": "RISK-001",
    "title": "Risk 1",
    "likelihood": 3,
    "severity": 3,
    "initialRiskScore": 9,
    "riskLevel": "high",
    "status": "identified",
    ...
  }
]
```

### 3. Get Risk by ID

**Endpoint:** `GET /api/trpc/risks.get`

**Query Parameters:**
```json
{
  "id": 1
}
```

### 4. Update Risk

**Endpoint:** `POST /api/trpc/risks.update`

**Request Body:**
```json
{
  "id": 1,
  "title": "Updated Risk Title",
  "description": "Updated description",
  "likelihood": 2,
  "severity": 3,
  "status": "controlled",
  "residualLikelihood": 1,
  "residualSeverity": 2,
  "residualRiskScore": 2
}
```

**Valid Status Transitions:**
- `identified` → `assessed`, `closed`
- `assessed` → `controlled`, `closed`
- `controlled` → `monitored`, `closed`
- `monitored` → `closed`
- `closed` → (no transitions)

### 5. Delete Risk

**Endpoint:** `POST /api/trpc/risks.delete`

**Request Body:**
```json
{
  "id": 1
}
```

---

## 🧪 Testing with cURL

### Create Incident
```bash
curl -X POST http://localhost:3000/api/trpc/incidents.create \
  -H "Content-Type: application/json" \
  -H "Cookie: session=YOUR_SESSION_COOKIE" \
  -d '{
    "code": "INC-TEST-001",
    "title": "Test Incident",
    "description": "This is a test incident",
    "type": "incident",
    "severity": "high",
    "location": "Test Location",
    "affectedPersons": 1,
    "witnesses": "Test Witness"
  }'
```

### List Incidents
```bash
curl -X GET http://localhost:3000/api/trpc/incidents.list \
  -H "Cookie: session=YOUR_SESSION_COOKIE"
```

### Create Risk
```bash
curl -X POST http://localhost:3000/api/trpc/risks.create \
  -H "Content-Type: application/json" \
  -H "Cookie: session=YOUR_SESSION_COOKIE" \
  -d '{
    "code": "RISK-TEST-001",
    "title": "Test Risk",
    "hazard": "Test Hazard",
    "likelihood": 3,
    "severity": 3,
    "location": "Test Location",
    "activity": "Test Activity"
  }'
```

### List Risks
```bash
curl -X GET http://localhost:3000/api/trpc/risks.list \
  -H "Cookie: session=YOUR_SESSION_COOKIE"
```

---

## 🖥️ Frontend Testing

### Access Application
```
http://localhost:3000
```

### Test Incidents Page
1. Navigate to **Sự cố & Tai nạn** in sidebar
2. Click **Báo Cáo Sự Cố Mới** button
3. Fill in form:
   - Title: "Test Incident"
   - Description: "Test description"
   - Type: "incident"
   - Severity: "high"
   - Location: "Test Area"
   - Affected Persons: 1
4. Click **Lưu Sự Cố**
5. Verify incident appears in list
6. Test Edit and Delete operations

### Test Risks Page
1. Navigate to **Đánh giá Rủi ro** in sidebar
2. Click **Thêm Rủi Ro Mới** button
3. Fill in form:
   - Title: "Test Risk"
   - Hazard: "Test Hazard"
   - Likelihood: 3 (use slider)
   - Severity: 3 (use slider)
   - Location: "Test Area"
4. Verify Risk Score calculation (should be 9)
5. Verify Risk Level (should be "High")
6. Click **Lưu Rủi Ro**
7. Test Risk Matrix visualization
8. Test Edit and Delete operations

---

## ✅ Test Checklist

### Incidents CRUD
- [ ] Create incident with all fields
- [ ] Create incident with minimal fields
- [ ] List all incidents
- [ ] Get specific incident by ID
- [ ] Update incident title
- [ ] Update incident severity
- [ ] Update incident status
- [ ] Update root cause analysis
- [ ] Delete incident
- [ ] Verify code uniqueness
- [ ] Verify status workflow

### Risks CRUD
- [ ] Create risk with likelihood/severity
- [ ] Verify risk score calculation (5x5 matrix)
- [ ] Verify risk level assignment
- [ ] List all risks
- [ ] Get specific risk by ID
- [ ] Update risk likelihood
- [ ] Update risk severity
- [ ] Verify residual risk calculation
- [ ] Delete risk
- [ ] Verify code uniqueness
- [ ] Verify status workflow

### Data Validation
- [ ] Reject missing required fields
- [ ] Reject invalid enum values
- [ ] Reject out-of-range values
- [ ] Accept optional fields
- [ ] Validate email format (if applicable)
- [ ] Validate date ranges

### Error Handling
- [ ] Handle database connection errors
- [ ] Handle duplicate code errors
- [ ] Handle invalid input
- [ ] Provide meaningful error messages
- [ ] Handle concurrent requests

### Performance
- [ ] List 100+ incidents efficiently
- [ ] List 100+ risks efficiently
- [ ] Search/filter operations
- [ ] Pagination (if implemented)

---

## 📊 Sample Test Data

### Incident Examples

**Near Miss:**
```json
{
  "code": "INC-NEARMISS-001",
  "title": "Near miss: Tool dropped from height",
  "description": "Wrench fell from 3 meters but no one was below",
  "type": "near_miss",
  "severity": "low",
  "location": "Warehouse A, Section 2",
  "affectedPersons": 0,
  "witnesses": "John Doe"
}
```

**Unsafe Act:**
```json
{
  "code": "INC-UNSAFE-ACT-001",
  "title": "Worker not wearing safety equipment",
  "description": "Worker observed working without hard hat in construction area",
  "type": "unsafe_act",
  "severity": "medium",
  "location": "Construction Site B",
  "affectedPersons": 1,
  "witnesses": "Safety Officer A"
}
```

**Accident:**
```json
{
  "code": "INC-ACCIDENT-001",
  "title": "Chemical spill incident",
  "description": "50 liters of sulfuric acid spilled in Lab A",
  "type": "accident",
  "severity": "critical",
  "location": "Lab A",
  "affectedPersons": 2,
  "witnesses": "Lab Technician A, Lab Technician B"
}
```

### Risk Examples

**Low Risk:**
```json
{
  "code": "RISK-LOW-001",
  "title": "Wet floor in office",
  "hazard": "Slipping hazard from cleaning",
  "likelihood": 2,
  "severity": 2,
  "location": "Office Area",
  "activity": "Cleaning operations"
}
```

**High Risk:**
```json
{
  "code": "RISK-HIGH-001",
  "title": "Machinery without guards",
  "hazard": "Contact with rotating parts",
  "likelihood": 4,
  "severity": 5,
  "location": "Manufacturing Floor",
  "activity": "Machine operation"
}
```

**Very High Risk:**
```json
{
  "code": "RISK-VERYHIGH-001",
  "title": "Confined space entry without procedures",
  "hazard": "Oxygen deficiency, toxic gas exposure",
  "likelihood": 5,
  "severity": 5,
  "location": "Tank Room",
  "activity": "Maintenance work"
}
```

---

## 🐛 Troubleshooting

### Issue: "Database not available"
**Solution:** Ensure database is running and `DATABASE_URL` is set correctly
```bash
# Check database connection
mysql -h localhost -u root -p
```

### Issue: "Code is required" error
**Solution:** Ensure code is generated before submission
```javascript
const code = `INC-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
```

### Issue: "Invalid incident type" error
**Solution:** Use only valid enum values
```
Valid types: near_miss, unsafe_act, unsafe_condition, incident, accident
```

### Issue: Tests fail with "Cannot find module"
**Solution:** Reinstall dependencies
```bash
pnpm install
pnpm db:push
```

### Issue: Dev server won't start
**Solution:** Clear cache and restart
```bash
rm -rf .vite node_modules/.vite
pnpm dev
```

---

## 📚 Additional Resources

- **Database Schema:** `/home/ubuntu/hse-manager-pro/drizzle/schema.ts`
- **API Routes:** `/home/ubuntu/hse-manager-pro/server/routers/`
- **Frontend Pages:** `/home/ubuntu/hse-manager-pro/client/src/pages/`
- **Unit Tests:** `/home/ubuntu/hse-manager-pro/server/routers/*.test.ts`

---

## ✨ Next Steps

1. **AI Integration:** Implement real AI analysis for incidents
2. **Notification System:** Add alerts for overdue actions
3. **Reporting:** Generate PDF reports
4. **Mobile App:** Develop mobile version
5. **Advanced Analytics:** Dashboard with trends and insights

---

**Status:** ✅ All CRUD operations fully functional and tested  
**Last Updated:** March 25, 2026
