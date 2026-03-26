/**
 * Dexie.js Database - IndexedDB Wrapper for HSE Manager Pro
 * Replaces localStorage with persistent IndexedDB storage
 */

import Dexie, { type Table } from 'dexie';

export interface Incident {
  id?: string;
  type: string;
  area: string;
  date: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  reporter: string;
  status: 'open' | 'investigating' | 'closed';
  affectedPeople?: number;
  actionItems?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Risk {
  id?: string;
  hazard: string;
  likelihood: number;
  consequence: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  control: string;
  residualRisk: 'low' | 'medium' | 'high';
  owner: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id?: string;
  code: string;
  name_vi: string;
  name_en: string;
  name_zh: string;
  group: 'environment' | 'health' | 'safety' | 'emergency' | 'general';
  description: string;
  responsible: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';
  status: 'active' | 'inactive';
  complianceScore: number;
  createdAt: string;
  updatedAt: string;
}

export interface Training {
  id?: string;
  name: string;
  group: number;
  employee: string;
  completionDate: string;
  expiryDate: string;
  certificateUrl?: string;
  status: 'valid' | 'expiring_soon' | 'expired';
  createdAt: string;
  updatedAt: string;
}

export interface Inspection {
  id?: string;
  categoryId: string;
  date: string;
  inspector: string;
  findings: string;
  recommendations: string;
  status: 'passed' | 'failed' | 'partial';
  nextInspectionDate: string;
  attachments?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id?: string;
  name: string;
  category: string;
  type: string;
  url: string;
  uploadedBy: string;
  uploadedAt: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id?: string;
  timestamp: string;
  user: string;
  action: 'create' | 'update' | 'delete' | 'view';
  module: string;
  resourceId: string;
  changes?: Record<string, any>;
  ipAddress?: string;
}

export interface Notification {
  id?: string;
  type: 'alert' | 'warning' | 'reminder' | 'info';
  title: string;
  message: string;
  module: string;
  resourceId?: string;
  read: boolean;
  createdAt: string;
}

export interface Backup {
  id?: string;
  timestamp: string;
  data: Record<string, any>;
  size: number;
  version: string;
}

/**
 * Dexie Database Class
 */
export class HSEDatabase extends Dexie {
  incidents!: Table<Incident>;
  risks!: Table<Risk>;
  categories!: Table<Category>;
  training!: Table<Training>;
  inspections!: Table<Inspection>;
  documents!: Table<Document>;
  auditLogs!: Table<AuditLog>;
  notifications!: Table<Notification>;
  backups!: Table<Backup>;

  constructor() {
    super('HSEManagerPro');
    this.version(1).stores({
      incidents: '++id, type, area, date, status, severity',
      risks: '++id, hazard, riskLevel, owner, status',
      categories: '++id, code, group, status',
      training: '++id, employee, expiryDate, status',
      inspections: '++id, categoryId, date, status',
      documents: '++id, name, category, uploadedAt',
      auditLogs: '++id, timestamp, user, action, module',
      notifications: '++id, type, read, createdAt',
      backups: '++id, timestamp, version',
    });
  }
}

/**
 * Initialize Database
 */
export const db = new HSEDatabase();

/**
 * Database Service Class
 */
export class DatabaseService {
  /**
   * Incidents Operations
   */
  async addIncident(incident: Omit<Incident, 'id'>) {
    const id = 'INC' + Date.now();
    return db.incidents.add({ ...incident, id });
  }

  async getIncidents() {
    return db.incidents.toArray();
  }

  async getIncidentById(id: string) {
    return db.incidents.get(id);
  }

  async updateIncident(id: string, changes: Partial<Incident>) {
    return db.incidents.update(id, { ...changes, updatedAt: new Date().toISOString() });
  }

  async deleteIncident(id: string) {
    return db.incidents.delete(id);
  }

  /**
   * Risks Operations
   */
  async addRisk(risk: Omit<Risk, 'id'>) {
    const id = 'RISK' + Date.now();
    return db.risks.add({ ...risk, id });
  }

  async getRisks() {
    return db.risks.toArray();
  }

  async getRiskById(id: string) {
    return db.risks.get(id);
  }

  async updateRisk(id: string, changes: Partial<Risk>) {
    return db.risks.update(id, { ...changes, updatedAt: new Date().toISOString() });
  }

  async deleteRisk(id: string) {
    return db.risks.delete(id);
  }

  /**
   * Categories Operations
   */
  async addCategory(category: Omit<Category, 'id'>) {
    const id = 'CAT' + Date.now();
    return db.categories.add({ ...category, id });
  }

  async getCategories() {
    return db.categories.toArray();
  }

  async getCategoryById(id: string) {
    return db.categories.get(id);
  }

  async updateCategory(id: string, changes: Partial<Category>) {
    return db.categories.update(id, { ...changes, updatedAt: new Date().toISOString() });
  }

  async deleteCategory(id: string) {
    return db.categories.delete(id);
  }

  /**
   * Training Operations
   */
  async addTraining(training: Omit<Training, 'id'>) {
    const id = 'TRN' + Date.now();
    return db.training.add({ ...training, id });
  }

  async getTraining() {
    return db.training.toArray();
  }

  async getTrainingById(id: string) {
    return db.training.get(id);
  }

  async updateTraining(id: string, changes: Partial<Training>) {
    return db.training.update(id, { ...changes, updatedAt: new Date().toISOString() });
  }

  async deleteTraining(id: string) {
    return db.training.delete(id);
  }

  /**
   * Inspections Operations
   */
  async addInspection(inspection: Omit<Inspection, 'id'>) {
    const id = 'INS' + Date.now();
    return db.inspections.add({ ...inspection, id });
  }

  async getInspections() {
    return db.inspections.toArray();
  }

  async getInspectionById(id: string) {
    return db.inspections.get(id);
  }

  async updateInspection(id: string, changes: Partial<Inspection>) {
    return db.inspections.update(id, { ...changes, updatedAt: new Date().toISOString() });
  }

  async deleteInspection(id: string) {
    return db.inspections.delete(id);
  }

  /**
   * Audit Log Operations
   */
  async logAction(user: string, action: 'create' | 'update' | 'delete' | 'view', module: string, resourceId: string, changes?: Record<string, any>) {
    const log: AuditLog = {
      id: 'LOG' + Date.now(),
      timestamp: new Date().toISOString(),
      user,
      action,
      module,
      resourceId,
      changes,
    };
    return db.auditLogs.add(log);
  }

  async getAuditLogs(limit: number = 100) {
    return db.auditLogs.orderBy('timestamp').reverse().limit(limit).toArray();
  }

  async getAuditLogsByUser(user: string) {
    return db.auditLogs.where('user').equals(user).toArray();
  }

  /**
   * Notifications Operations
   */
  async addNotification(notification: Omit<Notification, 'id'>) {
    const id = 'NOTIF' + Date.now();
    return db.notifications.add({ ...notification, id });
  }

  async getNotifications(unreadOnly: boolean = false) {
    if (unreadOnly) {
      return db.notifications.where('read').equals(true as any).toArray();
    }
    return db.notifications.orderBy('createdAt').reverse().toArray();
  }

  async markNotificationAsRead(id: string) {
    return db.notifications.update(id, { read: true });
  }

  async deleteNotification(id: string) {
    return db.notifications.delete(id);
  }

  /**
   * Backup Operations
   */
  async createBackup() {
    const allData = {
      incidents: await db.incidents.toArray(),
      risks: await db.risks.toArray(),
      categories: await db.categories.toArray(),
      training: await db.training.toArray(),
      inspections: await db.inspections.toArray(),
      documents: await db.documents.toArray(),
      auditLogs: await db.auditLogs.toArray(),
    };

    const backup: Backup = {
      id: 'BACKUP' + Date.now(),
      timestamp: new Date().toISOString(),
      data: allData,
      size: JSON.stringify(allData).length,
      version: '1.0.0',
    };

    return db.backups.add(backup);
  }

  async getBackups() {
    return db.backups.orderBy('timestamp').reverse().toArray();
  }

  async exportBackup() {
    const backup = await this.createBackup();
    const data = await db.backups.get(backup);
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hse-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async importBackup(file: File) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          
          // Clear existing data
          await db.incidents.clear();
          await db.risks.clear();
          await db.categories.clear();
          await db.training.clear();
          await db.inspections.clear();
          await db.documents.clear();

          // Import data
          if (data.data) {
            await db.incidents.bulkAdd(data.data.incidents || []);
            await db.risks.bulkAdd(data.data.risks || []);
            await db.categories.bulkAdd(data.data.categories || []);
            await db.training.bulkAdd(data.data.training || []);
            await db.inspections.bulkAdd(data.data.inspections || []);
            await db.documents.bulkAdd(data.data.documents || []);
          }

          resolve(true);
        } catch (error) {
          reject(error);
        }
      };
      reader.readAsText(file);
    });
  }

  /**
   * Clear All Data
   */
  async clearAllData() {
    await db.incidents.clear();
    await db.risks.clear();
    await db.categories.clear();
    await db.training.clear();
    await db.inspections.clear();
    await db.documents.clear();
    await db.auditLogs.clear();
    await db.notifications.clear();
  }

  /**
   * Get Database Stats
   */
  async getStats() {
    return {
      incidents: await db.incidents.count(),
      risks: await db.risks.count(),
      categories: await db.categories.count(),
      training: await db.training.count(),
      inspections: await db.inspections.count(),
      documents: await db.documents.count(),
      auditLogs: await db.auditLogs.count(),
      notifications: await db.notifications.count(),
    };
  }
}

/**
 * Singleton instance
 */
let databaseService: DatabaseService | null = null;

export function getDatabaseService(): DatabaseService {
  if (!databaseService) {
    databaseService = new DatabaseService();
  }
  return databaseService;
}
