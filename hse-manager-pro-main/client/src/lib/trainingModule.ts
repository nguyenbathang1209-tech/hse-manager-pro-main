/**
 * Training Module - HSE Manager Pro
 * Tuân thủ NĐ 44/2016 về đào tạo an toàn lao động
 * 
 * Phân nhóm đào tạo:
 * - Nhóm 1: Lao động mới, chuyển công việc, tạm thời (Cơ bản)
 * - Nhóm 2: Lao động làm việc ở độ cao, không gian hẹp (Chuyên sâu)
 * - Nhóm 3: Người quản lý, giám sát (Quản lý)
 * - Nhóm 4: Cấp cao (Lãnh đạo)
 * - Nhóm 5: Cập nhật kiến thức (Nâng cao)
 * - Nhóm 6: Đào tạo lại (Bắt buộc)
 */

export type TrainingGroup = 1 | 2 | 3 | 4 | 5 | 6;
export type TrainingStatus = 'scheduled' | 'in_progress' | 'completed' | 'expired' | 'overdue';

export interface TrainingRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  trainingGroup: TrainingGroup;
  trainingType: string; // 'Initial', 'Refresher', 'Specialized', 'Management'
  trainingDate: string; // YYYY-MM-DD
  completionDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  certificateNumber: string;
  certificateUrl?: string;
  trainer: string;
  score?: number;
  status: TrainingStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrainingSchedule {
  id: string;
  year: number;
  quarter: number;
  trainingGroup: TrainingGroup;
  plannedDate: string;
  actualDate?: string;
  location: string;
  trainer: string;
  maxParticipants: number;
  registeredCount: number;
  status: 'planned' | 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
}

/**
 * Tính toán thời hạn hiệu lực chứng chỉ theo nhóm đào tạo
 * NĐ 44/2016: Tùy theo nhóm, từ 1-2 năm
 */
export function getTrainingValidity(group: TrainingGroup): number {
  const validity: Record<TrainingGroup, number> = {
    1: 2, // 2 năm
    2: 2, // 2 năm
    3: 1, // 1 năm (cập nhật hàng năm)
    4: 1, // 1 năm
    5: 2, // 2 năm
    6: 2, // 2 năm
  };
  return validity[group];
}

/**
 * Tính toán ngày hết hạn
 */
export function calculateExpiryDate(completionDate: string, group: TrainingGroup): string {
  const date = new Date(completionDate);
  const years = getTrainingValidity(group);
  date.setFullYear(date.getFullYear() + years);
  return date.toISOString().split('T')[0];
}

/**
 * Xác định trạng thái đào tạo
 */
export function getTrainingStatus(record: TrainingRecord): TrainingStatus {
  const today = new Date();
  const expiryDate = new Date(record.expiryDate);
  const completionDate = new Date(record.completionDate);

  if (today > expiryDate) {
    return 'expired';
  }

  if (today > new Date(completionDate)) {
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntilExpiry <= 30) {
      return 'overdue';
    }
    return 'completed';
  }

  if (today.getTime() === completionDate.getTime()) {
    return 'completed';
  }

  return 'scheduled';
}

/**
 * Tạo cảnh báo đào tạo
 */
export function generateTrainingAlerts(records: TrainingRecord[]): string[] {
  const alerts: string[] = [];
  const today = new Date();

  records.forEach(record => {
    const expiryDate = new Date(record.expiryDate);
    const daysRemaining = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (daysRemaining < 0) {
      alerts.push(`🔴 HẾT HẠN: ${record.employeeName} (${record.department}) - Nhóm ${record.trainingGroup}`);
    } else if (daysRemaining <= 7) {
      alerts.push(`🟠 7 NGÀY: ${record.employeeName} (${record.department}) - Nhóm ${record.trainingGroup}`);
    } else if (daysRemaining <= 30) {
      alerts.push(`🟡 30 NGÀY: ${record.employeeName} (${record.department}) - Nhóm ${record.trainingGroup}`);
    } else if (daysRemaining <= 60) {
      alerts.push(`🔵 60 NGÀY: ${record.employeeName} (${record.department}) - Nhóm ${record.trainingGroup}`);
    }
  });

  return alerts;
}

/**
 * Thống kê đào tạo theo nhóm
 */
export function getTrainingStatistics(records: TrainingRecord[]): {
  byGroup: Record<TrainingGroup, { total: number; expired: number; valid: number; percentage: number }>;
  byDepartment: Record<string, { total: number; expired: number; valid: number }>;
  overallCompliance: number;
} {
  const stats = {
    byGroup: {} as Record<TrainingGroup, { total: number; expired: number; valid: number; percentage: number }>,
    byDepartment: {} as Record<string, { total: number; expired: number; valid: number }>,
    overallCompliance: 0,
  };

  // Khởi tạo cho tất cả nhóm
  for (let i = 1; i <= 6; i++) {
    stats.byGroup[i as TrainingGroup] = { total: 0, expired: 0, valid: 0, percentage: 0 };
  }

  let totalRecords = 0;
  let validRecords = 0;

  records.forEach(record => {
    const status = getTrainingStatus(record);
    const isValid = status === 'completed' || status === 'scheduled';

    // By group
    stats.byGroup[record.trainingGroup].total++;
    if (!isValid) {
      stats.byGroup[record.trainingGroup].expired++;
    } else {
      stats.byGroup[record.trainingGroup].valid++;
    }

    // By department
    if (!stats.byDepartment[record.department]) {
      stats.byDepartment[record.department] = { total: 0, expired: 0, valid: 0 };
    }
    stats.byDepartment[record.department].total++;
    if (!isValid) {
      stats.byDepartment[record.department].expired++;
    } else {
      stats.byDepartment[record.department].valid++;
    }

    totalRecords++;
    if (isValid) validRecords++;
  });

  // Tính phần trăm cho từng nhóm
  Object.keys(stats.byGroup).forEach(group => {
    const g = parseInt(group) as TrainingGroup;
    if (stats.byGroup[g].total > 0) {
      stats.byGroup[g].percentage = Math.round((stats.byGroup[g].valid / stats.byGroup[g].total) * 100);
    }
  });

  // Overall compliance
  stats.overallCompliance = totalRecords > 0 ? Math.round((validRecords / totalRecords) * 100) : 0;

  return stats;
}

/**
 * Dữ liệu mẫu
 */
export const SAMPLE_TRAINING_RECORDS: TrainingRecord[] = [
  {
    id: 'TRN001',
    employeeId: 'EMP001',
    employeeName: 'Nguyễn Văn A',
    department: 'Production',
    trainingGroup: 1,
    trainingType: 'Initial',
    trainingDate: '2024-01-15',
    completionDate: '2024-01-20',
    expiryDate: '2026-01-20',
    certificateNumber: 'CERT-2024-001',
    trainer: 'Trần Thị B',
    score: 85,
    status: 'completed',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'TRN002',
    employeeId: 'EMP002',
    employeeName: 'Lê Văn C',
    department: 'Production',
    trainingGroup: 2,
    trainingType: 'Specialized',
    trainingDate: '2023-06-10',
    completionDate: '2023-06-15',
    expiryDate: '2025-06-15',
    certificateNumber: 'CERT-2023-045',
    trainer: 'Phạm Văn D',
    score: 92,
    status: 'completed',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'TRN003',
    employeeId: 'EMP003',
    employeeName: 'Hoàng Thị E',
    department: 'Management',
    trainingGroup: 3,
    trainingType: 'Management',
    trainingDate: '2024-03-01',
    completionDate: '2024-03-05',
    expiryDate: '2025-03-05',
    certificateNumber: 'CERT-2024-089',
    trainer: 'Võ Văn F',
    score: 88,
    status: 'completed',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'TRN004',
    employeeId: 'EMP004',
    employeeName: 'Đặng Văn G',
    department: 'Production',
    trainingGroup: 1,
    trainingType: 'Refresher',
    trainingDate: '2024-11-01',
    completionDate: '2024-11-05',
    expiryDate: '2026-11-05',
    certificateNumber: 'CERT-2024-156',
    trainer: 'Trần Thị B',
    score: 80,
    status: 'completed',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/**
 * Training Service Class
 */
export class TrainingService {
  private records: TrainingRecord[] = [];
  private schedules: TrainingSchedule[] = [];

  constructor() {
    const storedRecords = localStorage.getItem('hse_training_records');
    this.records = storedRecords ? JSON.parse(storedRecords) : SAMPLE_TRAINING_RECORDS;

    const storedSchedules = localStorage.getItem('hse_training_schedules');
    this.schedules = storedSchedules ? JSON.parse(storedSchedules) : [];
  }

  /**
   * Lấy tất cả bản ghi đào tạo
   */
  getAllRecords(): TrainingRecord[] {
    return [...this.records];
  }

  /**
   * Tìm bản ghi theo nhân viên
   */
  getEmployeeTraining(employeeId: string): TrainingRecord[] {
    return this.records.filter(r => r.employeeId === employeeId);
  }

  /**
   * Lấy bản ghi sắp hết hạn
   */
  getExpiringRecords(daysRemaining: number = 90): TrainingRecord[] {
    const today = new Date();
    const cutoffDate = new Date(today.getTime() + daysRemaining * 24 * 60 * 60 * 1000);

    return this.records.filter(record => {
      const expiryDate = new Date(record.expiryDate);
      return expiryDate <= cutoffDate && expiryDate > today;
    });
  }

  /**
   * Lấy bản ghi hết hạn
   */
  getExpiredRecords(): TrainingRecord[] {
    const today = new Date();
    return this.records.filter(record => {
      const expiryDate = new Date(record.expiryDate);
      return expiryDate < today;
    });
  }

  /**
   * Thêm bản ghi đào tạo
   */
  addRecord(record: Omit<TrainingRecord, 'id' | 'createdAt' | 'updatedAt'>): TrainingRecord {
    const newRecord: TrainingRecord = {
      ...record,
      id: `TRN_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.records.push(newRecord);
    this.save();
    return newRecord;
  }

  /**
   * Cập nhật bản ghi
   */
  updateRecord(id: string, updates: Partial<TrainingRecord>): TrainingRecord | null {
    const index = this.records.findIndex(r => r.id === id);
    if (index === -1) return null;

    this.records[index] = {
      ...this.records[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.save();
    return this.records[index];
  }

  /**
   * Xóa bản ghi
   */
  deleteRecord(id: string): boolean {
    const index = this.records.findIndex(r => r.id === id);
    if (index === -1) return false;

    this.records.splice(index, 1);
    this.save();
    return true;
  }

  /**
   * Lưu vào localStorage
   */
  private save(): void {
    localStorage.setItem('hse_training_records', JSON.stringify(this.records));
  }
}

/**
 * Singleton instance
 */
let trainingService: TrainingService | null = null;

export function getTrainingService(): TrainingService {
  if (!trainingService) {
    trainingService = new TrainingService();
  }
  return trainingService;
}
