import { int, text, timestamp, varchar, integer, sqliteTable } from "drizzle-orm/sqlite-core";
import { mysqlTable, mysqlEnum } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = sqliteTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: integer("id").primaryKey({ autoIncrement: true }),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: text("openId").notNull().unique(),
  name: text("name"),
  email: text("email"),
  loginMethod: text("loginMethod"),
  role: text("role").default("employee").notNull(), // "manager" | "supervisor" | "employee"
  department: text("department"),
  supervisorId: integer("supervisorId"),
  createdAt: integer("createdAt", { mode: "timestamp" }).defaultNow().notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).defaultNow().onUpdateNow().notNull(),
  lastSignedIn: integer("lastSignedIn", { mode: "timestamp" }).defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type UserRole = "manager" | "supervisor" | "employee";

/**
 * AI Settings table - Store Ollama/OpenRouter configuration
 */
export const aiSettings = sqliteTable("ai_settings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  provider: text("provider").default("ollama").notNull(), // "ollama" | "openrouter"
  model: text("model").notNull(),
  apiKey: text("apiKey"),
  baseUrl: text("baseUrl"),
  createdAt: integer("createdAt", { mode: "timestamp" }).defaultNow().notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp" }).defaultNow().onUpdateNow().notNull(),
});

export type AISettings = typeof aiSettings.$inferSelect;
export type InsertAISettings = typeof aiSettings.$inferInsert;

/**
 * Incidents table - Track all incidents, accidents, near misses, unsafe acts/conditions
 */
export const incidents = mysqlTable("incidents", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["near_miss", "unsafe_act", "unsafe_condition", "incident", "accident"]).notNull(),
  severity: mysqlEnum("severity", ["low", "medium", "high", "critical"]).notNull(),
  status: mysqlEnum("status", ["reported", "investigating", "action_required", "closed"]).default("reported").notNull(),
  location: varchar("location", { length: 255 }),
  reportedBy: int("reportedBy").notNull(),
  reportedDate: timestamp("reportedDate").defaultNow().notNull(),
  investigator: int("investigator"),
  affectedPersons: int("affectedPersons").default(0),
  witnesses: text("witnesses"), // JSON array of witness names
  immediateCause: text("immediateCause"),
  rootCause: text("rootCause"),
  rootCauseJson: text("rootCauseJson"), // JSON for 5 why levels
  rootCauseMethod: varchar("rootCauseMethod", { length: 50 }), // 5why, 8d, fishbone
  riskId: int("riskId"), // Link to risk
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Incident = typeof incidents.$inferSelect;
export type InsertIncident = typeof incidents.$inferInsert;

/**
 * Risks table - Dynamic Risk Register with configurable 5x5 matrix
 */
export const risks = mysqlTable("risks", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  hazard: text("hazard").notNull(),
  location: varchar("location", { length: 255 }),
  activity: varchar("activity", { length: 255 }),
  likelihood: int("likelihood").notNull(), // 1-5
  severity: int("severity").notNull(), // 1-5
  initialRiskScore: int("initialRiskScore").notNull(), // likelihood * severity
  riskLevel: mysqlEnum("riskLevel", ["low", "medium", "high", "very_high"]).notNull(),
  controlMeasures: text("controlMeasures"), // JSON array
  residualLikelihood: int("residualLikelihood"), // After controls
  residualSeverity: int("residualSeverity"), // After controls
  residualRiskScore: int("residualRiskScore"), // After controls
  status: mysqlEnum("status", ["identified", "assessed", "controlled", "monitored", "closed"]).default("identified").notNull(),
  owner: int("owner").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Risk = typeof risks.$inferSelect;
export type InsertRisk = typeof risks.$inferInsert;

/**
 * Actions table - CAPA (Corrective and Preventive Actions)
 */
export const actions = mysqlTable("actions", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  source: mysqlEnum("source", ["incident", "inspection", "risk", "audit", "other"]).notNull(),
  sourceId: int("sourceId"), // incident_id, risk_id, etc.
  assignedTo: int("assignedTo").notNull(),
  assignedBy: int("assignedBy").notNull(),
  dueDate: timestamp("dueDate").notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high", "critical"]).notNull(),
  status: mysqlEnum("status", ["open", "in_progress", "overdue", "closed"]).default("open").notNull(),
  completionDate: timestamp("completionDate"),
  verificationEvidence: text("verificationEvidence"),
  verifiedBy: int("verifiedBy"),
  verificationDate: timestamp("verificationDate"),
  lastEscalation: timestamp("lastEscalation"),
  escalationLevel: int("escalationLevel").default(0), // 0=none, 1=warning, 2=manager, 3=escalate
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Action = typeof actions.$inferSelect;
export type InsertAction = typeof actions.$inferInsert;

/**
 * Daily HSE Logs table - Daily checklists and unsafe act/condition logging
 */
export const dailyLogs = mysqlTable("daily_logs", {
  id: int("id").autoincrement().primaryKey(),
  date: timestamp("date").notNull(),
  shift: mysqlEnum("shift", ["morning", "afternoon", "night"]).notNull(),
  location: varchar("location", { length: 255 }),
  checklistItems: text("checklistItems"), // JSON array of checklist items
  unsafeActs: text("unsafeActs"), // JSON array of unsafe acts
  unsafeConditions: text("unsafeConditions"), // JSON array of unsafe conditions
  reportedBy: int("reportedBy").notNull(),
  supervisor: int("supervisor"),
  status: mysqlEnum("status", ["draft", "submitted", "reviewed"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DailyLog = typeof dailyLogs.$inferSelect;
export type InsertDailyLog = typeof dailyLogs.$inferInsert;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  incidents: many(incidents),
  risks: many(risks),
  actions: many(actions),
  dailyLogs: many(dailyLogs),
}));

export const incidentsRelations = relations(incidents, ({ one, many }) => ({
  reporter: one(users, {
    fields: [incidents.reportedBy],
    references: [users.id],
  }),
  investigatorUser: one(users, {
    fields: [incidents.investigator],
    references: [users.id],
  }),
  risk: one(risks, {
    fields: [incidents.riskId],
    references: [risks.id],
  }),
  actions: many(actions),
}));

export const risksRelations = relations(risks, ({ one, many }) => ({
  owner: one(users, {
    fields: [risks.owner],
    references: [users.id],
  }),
  incidents: many(incidents),
}));

export const actionsRelations = relations(actions, ({ one }) => ({
  assignee: one(users, {
    fields: [actions.assignedTo],
    references: [users.id],
  }),
  assigner: one(users, {
    fields: [actions.assignedBy],
    references: [users.id],
  }),
  sourceIncident: one(incidents, {
    fields: [actions.sourceId],
    references: [incidents.id],
  }),
}));

export const dailyLogsRelations = relations(dailyLogs, ({ one }) => ({
  reporter: one(users, {
    fields: [dailyLogs.reportedBy],
    references: [users.id],
  }),
  supervisorUser: one(users, {
    fields: [dailyLogs.supervisor],
    references: [users.id],
  }),
}));

/**
 * Documents table - SOP and HSE documents management
 */
export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  category: varchar("category", { length: 100 }).notNull(), // SOP, Policy, Procedure, etc.
  version: varchar("version", { length: 20 }).notNull().default("1.0"),
  fileUrl: text("fileUrl").notNull(), // S3 or cloud storage URL
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileSize: int("fileSize"), // in bytes
  mimeType: varchar("mimeType", { length: 100 }),
  effectiveDate: timestamp("effectiveDate").notNull(),
  expiryDate: timestamp("expiryDate"),
  uploadedBy: int("uploadedBy").notNull(),
  status: mysqlEnum("status", ["draft", "active", "archived", "expired"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

/**
 * Reports table - HSE daily/weekly/monthly reports
 */
export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["daily", "weekly", "monthly"]).notNull(),
  period: varchar("period", { length: 50 }).notNull(), // e.g., "2026-03-25", "2026-W12", "2026-03"
  content: text("content"), // Report content (markdown or HTML)
  status: mysqlEnum("status", ["draft", "submitted", "completed"]).default("draft").notNull(),
  submittedBy: int("submittedBy"),
  submittedDate: timestamp("submittedDate"),
  dueDate: timestamp("dueDate").notNull(),
  completedDate: timestamp("completedDate"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;

/**
 * Regulations table - Legal compliance and regulations tracking
 */
export const regulations = mysqlTable("regulations", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  title: text("title").notNull(),
  regulationCode: varchar("regulationCode", { length: 100 }).notNull(), // e.g., ISO 45001:2018
  description: text("description"),
  category: varchar("category", { length: 100 }).notNull(), // ISO, National, Local, etc.
  effectiveDate: timestamp("effectiveDate").notNull(),
  expiryDate: timestamp("expiryDate"),
  summary: text("summary"), // AI-generated summary
  applicableDepartments: text("applicableDepartments"), // JSON array
  complianceStatus: mysqlEnum("complianceStatus", ["compliant", "non_compliant", "partial", "not_applicable"]).default("compliant").notNull(),
  lastReviewDate: timestamp("lastReviewDate"),
  nextReviewDate: timestamp("nextReviewDate"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Regulation = typeof regulations.$inferSelect;
export type InsertRegulation = typeof regulations.$inferInsert;

/**
 * Budget table - HSE budget tracking and management
 */
export const budgets = mysqlTable("budgets", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  title: text("title").notNull(),
  category: varchar("category", { length: 100 }).notNull(), // Equipment, Training, PPE, etc.
  description: text("description"),
  plannedAmount: decimal("plannedAmount", { precision: 12, scale: 2 }).notNull(),
  actualAmount: decimal("actualAmount", { precision: 12, scale: 2 }).default("0"),
  currency: varchar("currency", { length: 10 }).default("USD"),
  status: mysqlEnum("status", ["planned", "approved", "in_progress", "completed", "cancelled"]).default("planned").notNull(),
  fiscalYear: varchar("fiscalYear", { length: 10 }).notNull(), // e.g., "2026"
  budgetPlanUrl: text("budgetPlanUrl"), // File upload URL
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Budget = typeof budgets.$inferSelect;
export type InsertBudget = typeof budgets.$inferInsert;

/**
 * Inspections table - HSE inspections and audits
 */
export const inspections = mysqlTable("inspections", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  title: text("title").notNull(),
  area: varchar("area", { length: 255 }).notNull(), // Location/Department
  type: mysqlEnum("type", ["inspection", "audit", "walkthrough"]).notNull(),
  checklist: text("checklist"), // JSON array of checklist items
  findings: text("findings"), // JSON array of findings
  status: mysqlEnum("status", ["planned", "in_progress", "completed", "closed"]).default("planned").notNull(),
  inspectionDate: timestamp("inspectionDate").notNull(),
  inspectedBy: int("inspectedBy").notNull(),
  approvedBy: int("approvedBy"),
  approvalDate: timestamp("approvalDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Inspection = typeof inspections.$inferSelect;
export type InsertInspection = typeof inspections.$inferInsert;

/**
 * Training table - HSE training courses and certifications
 */
export const trainings = mysqlTable("trainings", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  trainer: varchar("trainer", { length: 255 }).notNull(),
  trainingDate: timestamp("trainingDate").notNull(),
  duration: int("duration"), // in hours
  location: varchar("location", { length: 255 }),
  participants: text("participants"), // JSON array of user IDs
  certificateTemplate: text("certificateTemplate"), // URL to certificate template
  certificateExpiry: int("certificateExpiry"), // in days from training date
  status: mysqlEnum("status", ["planned", "in_progress", "completed", "cancelled"]).default("planned").notNull(),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Training = typeof trainings.$inferSelect;
export type InsertTraining = typeof trainings.$inferInsert;

/**
 * Training Participants table - Track individual training completion and certification
 */
export const trainingParticipants = mysqlTable("trainingParticipants", {
  id: int("id").autoincrement().primaryKey(),
  trainingId: int("trainingId").notNull(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", ["registered", "attended", "completed", "failed", "cancelled"]).default("registered").notNull(),
  completionDate: timestamp("completionDate"),
  certificateIssueDate: timestamp("certificateIssueDate"),
  certificateExpiryDate: timestamp("certificateExpiryDate"),
  certificateUrl: text("certificateUrl"),
  score: int("score"), // 0-100
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TrainingParticipant = typeof trainingParticipants.$inferSelect;
export type InsertTrainingParticipant = typeof trainingParticipants.$inferInsert;

/**
 * Updated relations
 */
export const documentsRelations = relations(documents, ({ one }) => ({
  uploader: one(users, {
    fields: [documents.uploadedBy],
    references: [users.id],
  }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  creator: one(users, {
    fields: [reports.createdBy],
    references: [users.id],
  }),
  submitter: one(users, {
    fields: [reports.submittedBy],
    references: [users.id],
  }),
}));

export const regulationsRelations = relations(regulations, ({ one }) => ({
  creator: one(users, {
    fields: [regulations.createdBy],
    references: [users.id],
  }),
}));

export const budgetsRelations = relations(budgets, ({ one }) => ({
  creator: one(users, {
    fields: [budgets.createdBy],
    references: [users.id],
  }),
}));

export const inspectionsRelations = relations(inspections, ({ one }) => ({
  inspector: one(users, {
    fields: [inspections.inspectedBy],
    references: [users.id],
  }),
  approver: one(users, {
    fields: [inspections.approvedBy],
    references: [users.id],
  }),
}));

export const trainingsRelations = relations(trainings, ({ one, many }) => ({
  creator: one(users, {
    fields: [trainings.createdBy],
    references: [users.id],
  }),
  participants: many(trainingParticipants),
}));

export const trainingParticipantsRelations = relations(trainingParticipants, ({ one }) => ({
  training: one(trainings, {
    fields: [trainingParticipants.trainingId],
    references: [trainings.id],
  }),
  user: one(users, {
    fields: [trainingParticipants.userId],
    references: [users.id],
  }),
}));


/**
 * HSE Plan table - Yearly HSE objectives and activities
 */
export const hsePlans = mysqlTable("hse_plans", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  year: int("year").notNull(),
  title: text("title").notNull(),
  objectives: text("objectives"), // JSON array of objectives
  activities: text("activities"), // JSON array of activities
  status: mysqlEnum("status", ["draft", "approved", "in_progress", "completed"]).default("draft").notNull(),
  createdBy: int("createdBy").notNull(),
  approvedBy: int("approvedBy"),
  approvalDate: timestamp("approvalDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type HSEPlan = typeof hsePlans.$inferSelect;
export type InsertHSEPlan = typeof hsePlans.$inferInsert;

/**
 * HSE Plan Activities table - Individual activities with tracking
 */
export const hsePlanActivities = mysqlTable("hse_plan_activities", {
  id: int("id").autoincrement().primaryKey(),
  planId: int("planId").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  responsible: int("responsible").notNull(),
  deadline: varchar("deadline", { length: 10 }).notNull(),
  status: mysqlEnum("status", ["pending", "in_progress", "completed", "overdue"]).default("pending").notNull(),
  priority: mysqlEnum("priority", ["low", "medium", "high"]).default("medium").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type HSEPlanActivity = typeof hsePlanActivities.$inferSelect;
export type InsertHSEPlanActivity = typeof hsePlanActivities.$inferInsert;

/**
 * HSE Categories table - HSE management categories
 */
export const hseCategories = mysqlTable("hse_categories", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  color: varchar("color", { length: 20 }),
  icon: varchar("icon", { length: 50 }),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type HSECategory = typeof hseCategories.$inferSelect;
export type InsertHSECategory = typeof hseCategories.$inferInsert;

/**
 * ISO Compliance table - Track ISO 45001 compliance status
 */
export const isoCompliance = mysqlTable("iso_compliance", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  requirement: text("requirement").notNull(),
  section: varchar("section", { length: 50 }), // e.g., "4.1", "5.2"
  status: mysqlEnum("status", ["compliant", "non_compliant", "partial", "not_applicable"]).default("partial").notNull(),
  evidence: text("evidence"),
  responsible: int("responsible"),
  reviewDate: varchar("reviewDate", { length: 10 }),
  nextReview: varchar("nextReview", { length: 10 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ISOCompliance = typeof isoCompliance.$inferSelect;
export type InsertISOCompliance = typeof isoCompliance.$inferInsert;

/**
 * Relations for HSE Plans
 */
export const hsePlansRelations = relations(hsePlans, ({ one, many }) => ({
  creator: one(users, {
    fields: [hsePlans.createdBy],
    references: [users.id],
  }),
  approver: one(users, {
    fields: [hsePlans.approvedBy],
    references: [users.id],
  }),
  activities: many(hsePlanActivities),
}));

export const hsePlanActivitiesRelations = relations(hsePlanActivities, ({ one }) => ({
  plan: one(hsePlans, {
    fields: [hsePlanActivities.planId],
    references: [hsePlans.id],
  }),
  responsiblePerson: one(users, {
    fields: [hsePlanActivities.responsible],
    references: [users.id],
  }),
}));

export const hseCategoriesRelations = relations(hseCategories, ({ one }) => ({
  creator: one(users, {
    fields: [hseCategories.createdBy],
    references: [users.id],
  }),
}));

export const isoComplianceRelations = relations(isoCompliance, ({ one }) => ({
  responsible: one(users, {
    fields: [isoCompliance.responsible],
    references: [users.id],
  }),
}));

/**
 * Attachments table - File management for all modules
 */
export const attachments = mysqlTable("attachments", {
  id: int("id").autoincrement().primaryKey(),
  moduleType: varchar("moduleType", { length: 50 }).notNull(), // "incident", "risk", "action", "training", "inspection"
  moduleId: int("moduleId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  filePath: text("filePath").notNull(), // S3/cloud storage URL
  fileSize: int("fileSize"), // bytes
  mimeType: varchar("mimeType", { length: 100 }),
  uploadedBy: int("uploadedBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Attachment = typeof attachments.$inferSelect;
export type InsertAttachment = typeof attachments.$inferInsert;

export const attachmentsRelations = relations(attachments, ({ one }) => ({
  uploader: one(users, {
    fields: [attachments.uploadedBy],
    references: [users.id],
  }),
}));

/**
 * Reminders table - AI-generated reminders and task scheduling
 */
export const reminders = mysqlTable("reminders", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  dueDate: timestamp("dueDate").notNull(),
  frequency: varchar("frequency", { length: 50 }), // "once", "daily", "weekly", "monthly"
  day: varchar("day", { length: 20 }), // For weekly: "monday", "friday", etc.
  time: varchar("time", { length: 8 }), // HH:mm format
  source: varchar("source", { length: 50 }).default("ai"), // "ai", "manual", "system"
  status: mysqlEnum("status", ["active", "completed", "dismissed", "archived"]).default("active").notNull(),
  notificationSent: boolean("notificationSent").default(false),
  createdBy: int("createdBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = typeof reminders.$inferInsert;

/**
 * SOP Documents table - Standard Operating Procedures created by AI
 */
export const sopDocuments = mysqlTable("sop_documents", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  title: text("title").notNull(),
  content: text("content"), // Markdown or HTML content
  category: varchar("category", { length: 100 }).notNull(), // "safety", "procedure", "emergency", etc.
  department: varchar("department", { length: 100 }), // Department/Area
  version: varchar("version", { length: 20 }).default("1.0"),
  status: mysqlEnum("status", ["draft", "active", "archived"]).default("draft").notNull(),
  lastReviewDate: timestamp("lastReviewDate"),
  nextReviewDate: timestamp("nextReviewDate"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SOPDocument = typeof sopDocuments.$inferSelect;
export type InsertSOPDocument = typeof sopDocuments.$inferInsert;

/**
 * AI Commands Log table - Track all AI-executed commands
 */
export const aiCommandsLog = mysqlTable("ai_commands_log", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  userMessage: text("userMessage").notNull(),
  intent: varchar("intent", { length: 100 }).notNull(), // "create_reminder", "create_sop", "create_action", etc.
  requestJson: text("requestJson"), // Full JSON request from Ollama
  responseJson: text("responseJson"), // Full JSON response from Ollama
  actionExecuted: boolean("actionExecuted").default(false),
  actionType: varchar("actionType", { length: 100 }), // What action was executed
  actionResult: text("actionResult"), // Result of execution
  status: mysqlEnum("status", ["success", "partial", "failed"]).default("success").notNull(),
  errorMessage: text("errorMessage"),
  executionTime: int("executionTime"), // milliseconds
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AICommandsLog = typeof aiCommandsLog.$inferSelect;
export type InsertAICommandsLog = typeof aiCommandsLog.$inferInsert;

/**
 * Relations for new tables
 */
export const remindersRelations = relations(reminders, ({ one }) => ({
  user: one(users, {
    fields: [reminders.userId],
    references: [users.id],
  }),
}));

export const sopDocumentsRelations = relations(sopDocuments, ({ one }) => ({
  creator: one(users, {
    fields: [sopDocuments.createdBy],
    references: [users.id],
  }),
}));

export const aiCommandsLogRelations = relations(aiCommandsLog, ({ one }) => ({
  user: one(users, {
    fields: [aiCommandsLog.userId],
    references: [users.id],
  }),
}));
