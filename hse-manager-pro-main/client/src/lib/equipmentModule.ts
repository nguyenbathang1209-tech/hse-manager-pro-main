/**
 * Equipment Module - HSE Manager Pro
 * Tuân thủ TT 36/2019 về kiểm định thiết bị an toàn
 * 
 * Loại thiết bị:
 * - Nâng hạ (Cần trục, Pa-lăng, Thang máy)
 * - Áp lực (Nồi hơi, Bình khí)
 * - Điện (Máy hàn, Máy khoan)
 * - Cơ khí (Máy tiện, Máy cắt)
 * - Khác (Thiết bị bảo vệ, Dụng cụ)
 */

export type EquipmentCategory = 'lifting' | 'pressure' | 'electrical' | 'mechanical' | 'other';
export type InspectionStatus = 'passed' | 'failed' | 'needs_repair' | 'pending';
export type MaintenanceType = 'preventive' | 'corrective' | 'emergency';

export interface Equipment {
  id: string;
  name: string;
  category: EquipmentCategory;
  model: string;
  serialNumber: string;
  qrCode: string; // QR code data
  location: string;
  department: string;
  purchaseDate: string;
  manufacturer: string;
  lastInspectionDate: string;
  nextInspectionDate: string;
  inspectionInterval: number; // Số tháng
  lastCertificationDate: string;
  certificationExpiryDate: string;
  certificationNumber: string;
  status: 'active' | 'inactive' | 'maintenance' | 'decommissioned';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InspectionRecord {
  id: string;
  equipmentId: string;
  inspectionDate: string;
  inspector: string;
  status: InspectionStatus;
  findings: string;
  recommendations: string;
  nextInspectionDate: string;
  certificateNumber?: string;
  attachments?: string[]; // File URLs
  createdAt: string;
}

export interface MaintenanceRecord {
  id: string;
  equipmentId: string;
  maintenanceDate: string;
  maintenanceType: MaintenanceType;
  technician: string;
  workDescription: string;
  partsReplaced?: string[];
  cost?: number;
  nextMaintenanceDate?: string;
  status: 'completed' | 'in_progress' | 'pending';
  createdAt: string;
}

/**
 * Xác định khoảng kiểm định theo loại thiết bị (TT 36/2019)
 */
export function getInspectionInterval(category: EquipmentCategory): number {
  const intervals: Record<EquipmentCategory, number> = {
    lifting: 12, // 12 tháng
    pressure: 12, // 12 tháng
    electrical: 24, // 24 tháng
    mechanical: 24, // 24 tháng
    other: 36, // 36 tháng
  };
  return intervals[category];
}

/**
 * Tính toán ngày kiểm định tiếp theo
 */
export function calculateNextInspectionDate(lastInspectionDate: string, category: EquipmentCategory): string {
  const date = new Date(lastInspectionDate);
  const months = getInspectionInterval(category);
  date.setMonth(date.getMonth() + months);
  return date.toISOString().split('T')[0];
}

/**
 * Tạo QR code cho thiết bị
 */
export function generateQRCode(equipmentId: string): string {
  // Giả lập: Trả về dữ liệu QR code (trong thực tế sử dụng thư viện QR code)
  return `https://qr.hse-manager.local/${equipmentId}`;
}

/**
 * Tạo cảnh báo thiết bị
 */
export function generateEquipmentAlerts(equipments: Equipment[]): string[] {
  const alerts: string[] = [];
  const today = new Date();

  equipments.forEach(equipment => {
    // Cảnh báo kiểm định sắp hết hạn
    const nextInspection = new Date(equipment.nextInspectionDate);
    const daysUntilInspection = Math.ceil((nextInspection.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntilInspection < 0) {
      alerts.push(`🔴 KIỂM ĐỊNH QUAHẠN: ${equipment.name} (${equipment.serialNumber})`);
    } else if (daysUntilInspection <= 7) {
      alerts.push(`🟠 KIỂM ĐỊNH SẮP HẠNG: ${equipment.name} (${daysUntilInspection} ngày)`);
    } else if (daysUntilInspection <= 30) {
      alerts.push(`🟡 KIỂM ĐỊNH 30 NGÀY: ${equipment.name}`);
    }

    // Cảnh báo chứng chỉ sắp hết hạn
    const certExpiry = new Date(equipment.certificationExpiryDate);
    const daysUntilCertExpiry = Math.ceil((certExpiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntilCertExpiry < 0) {
      alerts.push(`🔴 CHỨNG CHỈ HẾT HẠN: ${equipment.name} - BẢO VỆ NGAY!`);
    } else if (daysUntilCertExpiry <= 7) {
      alerts.push(`🟠 CHỨNG CHỈ SẮP HẾT HẠN: ${equipment.name} (${daysUntilCertExpiry} ngày)`);
    }

    // Cảnh báo thiết bị cần bảo trì
    if (equipment.status === 'maintenance') {
      alerts.push(`🟡 ĐANG BẢO TRÌ: ${equipment.name} - Tạm dừng sử dụng`);
    }
  });

  return alerts;
}

/**
 * Thống kê thiết bị
 */
export function getEquipmentStatistics(equipments: Equipment[], inspections: InspectionRecord[]): {
  totalEquipment: number;
  byCategory: Record<EquipmentCategory, number>;
  byStatus: Record<string, number>;
  needsInspection: number;
  failedInspections: number;
  certificationExpiringSoon: number;
} {
  const today = new Date();
  const stats = {
    totalEquipment: equipments.length,
    byCategory: {} as Record<EquipmentCategory, number>,
    byStatus: {} as Record<string, number>,
    needsInspection: 0,
    failedInspections: 0,
    certificationExpiringSoon: 0,
  };

  // By category
  equipments.forEach(eq => {
    stats.byCategory[eq.category] = (stats.byCategory[eq.category] || 0) + 1;
    stats.byStatus[eq.status] = (stats.byStatus[eq.status] || 0) + 1;

    // Needs inspection
    if (new Date(eq.nextInspectionDate) <= today) {
      stats.needsInspection++;
    }

    // Certification expiring soon
    const certExpiry = new Date(eq.certificationExpiryDate);
    const daysUntilExpiry = Math.ceil((certExpiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntilExpiry <= 30 && daysUntilExpiry > 0) {
      stats.certificationExpiringSoon++;
    }
  });

  // Failed inspections
  stats.failedInspections = inspections.filter(i => i.status === 'failed').length;

  return stats;
}

/**
 * Dữ liệu mẫu
 */
export const SAMPLE_EQUIPMENTS: Equipment[] = [
  {
    id: 'EQP001',
    name: 'Cần Trục Trên Đầu',
    category: 'lifting',
    model: 'CD1-5T',
    serialNumber: 'SN-2020-001',
    qrCode: generateQRCode('EQP001'),
    location: 'Khu A - Tầng 2',
    department: 'Production',
    purchaseDate: '2020-03-15',
    manufacturer: 'Konecranes',
    lastInspectionDate: '2024-09-01',
    nextInspectionDate: '2025-09-01',
    inspectionInterval: 12,
    lastCertificationDate: '2024-09-01',
    certificationExpiryDate: '2025-09-01',
    certificationNumber: 'CERT-KR-2024-001',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'EQP002',
    name: 'Nồi Hơi 5 Tấn',
    category: 'pressure',
    model: 'SB-5T',
    serialNumber: 'SN-2021-045',
    qrCode: generateQRCode('EQP002'),
    location: 'Khu B - Phòng Hơi',
    department: 'Utilities',
    purchaseDate: '2021-06-20',
    manufacturer: 'Vietsovpetro',
    lastInspectionDate: '2024-06-15',
    nextInspectionDate: '2025-06-15',
    inspectionInterval: 12,
    lastCertificationDate: '2024-06-15',
    certificationExpiryDate: '2025-06-15',
    certificationNumber: 'CERT-VSP-2024-089',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'EQP003',
    name: 'Máy Hàn Điện 400A',
    category: 'electrical',
    model: 'WD-400',
    serialNumber: 'SN-2022-156',
    qrCode: generateQRCode('EQP003'),
    location: 'Khu C - Xưởng Hàn',
    department: 'Fabrication',
    purchaseDate: '2022-01-10',
    manufacturer: 'Lincoln Electric',
    lastInspectionDate: '2024-03-01',
    nextInspectionDate: '2026-03-01',
    inspectionInterval: 24,
    lastCertificationDate: '2024-03-01',
    certificationExpiryDate: '2026-03-01',
    certificationNumber: 'CERT-LE-2024-234',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/**
 * Equipment Service Class
 */
export class EquipmentService {
  private equipments: Equipment[] = [];
  private inspections: InspectionRecord[] = [];
  private maintenance: MaintenanceRecord[] = [];

  constructor() {
    const storedEquipments = localStorage.getItem('hse_equipments');
    this.equipments = storedEquipments ? JSON.parse(storedEquipments) : SAMPLE_EQUIPMENTS;

    const storedInspections = localStorage.getItem('hse_inspections');
    this.inspections = storedInspections ? JSON.parse(storedInspections) : [];

    const storedMaintenance = localStorage.getItem('hse_maintenance');
    this.maintenance = storedMaintenance ? JSON.parse(storedMaintenance) : [];
  }

  /**
   * Lấy tất cả thiết bị
   */
  getAllEquipments(): Equipment[] {
    return [...this.equipments];
  }

  /**
   * Lấy thiết bị cần kiểm định
   */
  getEquipmentsNeedingInspection(): Equipment[] {
    const today = new Date();
    return this.equipments.filter(eq => new Date(eq.nextInspectionDate) <= today);
  }

  /**
   * Lấy thiết bị có chứng chỉ sắp hết hạn
   */
  getEquipmentsWithExpiringCertification(daysRemaining: number = 30): Equipment[] {
    const today = new Date();
    const cutoffDate = new Date(today.getTime() + daysRemaining * 24 * 60 * 60 * 1000);

    return this.equipments.filter(eq => {
      const certExpiry = new Date(eq.certificationExpiryDate);
      return certExpiry <= cutoffDate && certExpiry > today;
    });
  }

  /**
   * Thêm thiết bị
   */
  addEquipment(equipment: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>): Equipment {
    const newEquipment: Equipment = {
      ...equipment,
      id: `EQP_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.equipments.push(newEquipment);
    this.save();
    return newEquipment;
  }

  /**
   * Cập nhật thiết bị
   */
  updateEquipment(id: string, updates: Partial<Equipment>): Equipment | null {
    const index = this.equipments.findIndex(e => e.id === id);
    if (index === -1) return null;

    this.equipments[index] = {
      ...this.equipments[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.save();
    return this.equipments[index];
  }

  /**
   * Thêm bản ghi kiểm định
   */
  addInspection(inspection: Omit<InspectionRecord, 'id' | 'createdAt'>): InspectionRecord {
    const newInspection: InspectionRecord = {
      ...inspection,
      id: `INS_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    this.inspections.push(newInspection);

    // Cập nhật ngày kiểm định tiếp theo của thiết bị
    const equipment = this.equipments.find(e => e.id === inspection.equipmentId);
    if (equipment) {
      equipment.lastInspectionDate = inspection.inspectionDate;
      equipment.nextInspectionDate = inspection.nextInspectionDate;
      equipment.updatedAt = new Date().toISOString();
    }

    this.save();
    return newInspection;
  }

  /**
   * Lưu vào localStorage
   */
  private save(): void {
    localStorage.setItem('hse_equipments', JSON.stringify(this.equipments));
    localStorage.setItem('hse_inspections', JSON.stringify(this.inspections));
    localStorage.setItem('hse_maintenance', JSON.stringify(this.maintenance));
  }
}

/**
 * Singleton instance
 */
let equipmentService: EquipmentService | null = null;

export function getEquipmentService(): EquipmentService {
  if (!equipmentService) {
    equipmentService = new EquipmentService();
  }
  return equipmentService;
}
