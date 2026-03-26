/**
 * Audit Trail Module - HSE Manager Pro
 * Lưu log mọi thao tác: Ai, làm gì, lúc nào, dữ liệu cũ/mới
 */

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: string;
  action: 'create' | 'update' | 'delete' | 'view' | 'export' | 'login' | 'logout';
  resource: string; // 'incidents', 'risks', 'legal', etc.
  resourceId: string;
  resourceName: string;
  oldData?: Record<string, any>;
  newData?: Record<string, any>;
  changes?: string[]; // Danh sách các trường thay đổi
  ipAddress?: string;
  userAgent?: string;
  status: 'success' | 'failed';
  errorMessage?: string;
}

/**
 * Audit Trail Service
 */
export class AuditTrailService {
  private logs: AuditLog[] = [];
  private maxLogs: number = 10000; // Giới hạn số log lưu trữ

  constructor() {
    // Load từ localStorage
    const stored = localStorage.getItem('hse_audit_logs');
    if (stored) {
      this.logs = JSON.parse(stored);
    }
  }

  /**
   * Ghi log một thao tác
   */
  log(logData: Omit<AuditLog, 'id' | 'timestamp'>): AuditLog {
    const log: AuditLog = {
      ...logData,
      id: `LOG_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
    };

    this.logs.push(log);

    // Giới hạn số log
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Lưu vào localStorage
    this.save();

    return log;
  }

  /**
   * Lấy tất cả log
   */
  getAllLogs(): AuditLog[] {
    return [...this.logs];
  }

  /**
   * Tìm kiếm log theo tiêu chí
   */
  search(criteria: {
    userId?: string;
    action?: string;
    resource?: string;
    resourceId?: string;
    startDate?: string;
    endDate?: string;
  }): AuditLog[] {
    return this.logs.filter(log => {
      if (criteria.userId && log.userId !== criteria.userId) return false;
      if (criteria.action && log.action !== criteria.action) return false;
      if (criteria.resource && log.resource !== criteria.resource) return false;
      if (criteria.resourceId && log.resourceId !== criteria.resourceId) return false;

      if (criteria.startDate) {
        const startDate = new Date(criteria.startDate);
        if (new Date(log.timestamp) < startDate) return false;
      }

      if (criteria.endDate) {
        const endDate = new Date(criteria.endDate);
        if (new Date(log.timestamp) > endDate) return false;
      }

      return true;
    });
  }

  /**
   * Lấy log của một người dùng
   */
  getUserLogs(userId: string, limit: number = 100): AuditLog[] {
    return this.logs
      .filter(log => log.userId === userId)
      .slice(-limit);
  }

  /**
   * Lấy log của một resource
   */
  getResourceLogs(resource: string, resourceId: string): AuditLog[] {
    return this.logs.filter(log => log.resource === resource && log.resourceId === resourceId);
  }

  /**
   * Lấy log gần đây nhất
   */
  getRecentLogs(limit: number = 50): AuditLog[] {
    return this.logs.slice(-limit).reverse();
  }

  /**
   * Xóa log cũ (Admin only)
   */
  deleteOldLogs(daysOld: number = 90): number {
    const cutoffDate = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000);
    const originalLength = this.logs.length;

    this.logs = this.logs.filter(log => new Date(log.timestamp) > cutoffDate);

    this.save();

    return originalLength - this.logs.length;
  }

  /**
   * Xuất log thành CSV
   */
  exportToCSV(logs: AuditLog[] = this.logs): string {
    const headers = ['ID', 'Timestamp', 'User ID', 'User Name', 'User Role', 'Action', 'Resource', 'Resource ID', 'Resource Name', 'Status', 'Error'];
    const rows = logs.map(log => [
      log.id,
      log.timestamp,
      log.userId,
      log.userName,
      log.userRole,
      log.action,
      log.resource,
      log.resourceId,
      log.resourceName,
      log.status,
      log.errorMessage || '',
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    return csv;
  }

  /**
   * Lưu log vào localStorage
   */
  private save(): void {
    localStorage.setItem('hse_audit_logs', JSON.stringify(this.logs));
  }

  /**
   * Xóa tất cả log (Admin only)
   */
  clearAll(): void {
    this.logs = [];
    this.save();
  }

  /**
   * Thống kê log
   */
  getStatistics(startDate?: string, endDate?: string): {
    totalLogs: number;
    byAction: Record<string, number>;
    byResource: Record<string, number>;
    byUser: Record<string, number>;
    successCount: number;
    failedCount: number;
  } {
    let filteredLogs = this.logs;

    if (startDate) {
      const start = new Date(startDate);
      filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) >= start);
    }

    if (endDate) {
      const end = new Date(endDate);
      filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) <= end);
    }

    const stats = {
      totalLogs: filteredLogs.length,
      byAction: {} as Record<string, number>,
      byResource: {} as Record<string, number>,
      byUser: {} as Record<string, number>,
      successCount: 0,
      failedCount: 0,
    };

    filteredLogs.forEach(log => {
      // By action
      stats.byAction[log.action] = (stats.byAction[log.action] || 0) + 1;

      // By resource
      stats.byResource[log.resource] = (stats.byResource[log.resource] || 0) + 1;

      // By user
      stats.byUser[log.userName] = (stats.byUser[log.userName] || 0) + 1;

      // Success/Failed
      if (log.status === 'success') {
        stats.successCount++;
      } else {
        stats.failedCount++;
      }
    });

    return stats;
  }
}

/**
 * Singleton instance của AuditTrailService
 */
let auditService: AuditTrailService | null = null;

export function getAuditTrailService(): AuditTrailService {
  if (!auditService) {
    auditService = new AuditTrailService();
  }
  return auditService;
}

/**
 * Helper function để tính toán thay đổi giữa dữ liệu cũ và mới
 */
export function calculateChanges(oldData: Record<string, any>, newData: Record<string, any>): string[] {
  const changes: string[] = [];

  const allKeys = new Set([...Object.keys(oldData), ...Object.keys(newData)]);

  allKeys.forEach(key => {
    const oldValue = oldData[key];
    const newValue = newData[key];

    if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      changes.push(`${key}: ${JSON.stringify(oldValue)} → ${JSON.stringify(newValue)}`);
    }
  });

  return changes;
}
