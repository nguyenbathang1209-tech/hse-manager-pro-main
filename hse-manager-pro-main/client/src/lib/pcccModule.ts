/**
 * PCCC Module - HSE Manager Pro
 * Tuân thủ NĐ 136/2020 về phòng cháy chữa cháy
 * 
 * 5 Mục hồ sơ PCCC bắt buộc:
 * 1. Hồ sơ thiết kế PCCC
 * 2. Hồ sơ kiểm định định kỳ
 * 3. Hồ sơ bảo trì, sửa chữa
 * 4. Sơ đồ thoát hiểm, sơ đồ mặt bằng
 * 5. Hồ sơ huấn luyện, diễn tập
 */

export type PCCCDocumentType = 'design' | 'inspection' | 'maintenance' | 'evacuation' | 'training';
export type PCCCStatus = 'complete' | 'incomplete' | 'expired' | 'needs_update';

export interface PCCCDocument {
  id: string;
  type: PCCCDocumentType;
  title: string;
  description: string;
  fileUrl?: string;
  uploadDate: string;
  lastUpdateDate: string;
  expiryDate?: string;
  status: PCCCStatus;
  preparedBy: string;
  approvedBy?: string;
  approvalDate?: string;
  notes?: string;
  createdAt: string;
}

export interface EvacuationPlan {
  id: string;
  buildingName: string;
  floor: number;
  areaName: string;
  diagramUrl: string;
  exitCount: number;
  exitLocations: string[];
  assemblyPoint: string;
  assemblyPointLocation: string;
  capacity: number;
  lastUpdatedDate: string;
  hotspots: HotspotMarking[];
  createdAt: string;
}

export interface HotspotMarking {
  id: string;
  x: number; // Tọa độ X trên sơ đồ
  y: number; // Tọa độ Y trên sơ đồ
  type: 'exit' | 'fire_extinguisher' | 'alarm' | 'assembly_point' | 'hazard';
  label: string;
  description?: string;
}

export interface ExtinguisherCheck {
  id: string;
  extinguisherId: string;
  extinguisherLocation: string;
  extinguisherType: string; // Loại bình chữa cháy
  checkDate: string;
  nextCheckDate: string;
  inspector: string;
  status: 'passed' | 'failed' | 'needs_refill';
  pressure: string; // Áp suất hiện tại
  weight?: string; // Trọng lượng
  findings?: string;
  createdAt: string;
}

export interface FireDrill {
  id: string;
  drillDate: string;
  location: string;
  participantCount: number;
  duration: number; // Phút
  scenario: string;
  evacuationTime: number; // Phút
  issues: string;
  improvements: string;
  conductor: string;
  createdAt: string;
}

/**
 * Tạo cảnh báo PCCC
 */
export function generatePCCCAlerts(documents: PCCCDocument[], plans: EvacuationPlan[], checks: ExtinguisherCheck[]): string[] {
  const alerts: string[] = [];
  const today = new Date();

  // Kiểm tra tài liệu PCCC
  documents.forEach(doc => {
    if (doc.status === 'incomplete') {
      alerts.push(`🔴 CHƯA HOÀN THÀNH: ${doc.title} - Cần hoàn thành ngay`);
    }

    if (doc.expiryDate) {
      const expiryDate = new Date(doc.expiryDate);
      const daysRemaining = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      if (daysRemaining < 0) {
        alerts.push(`🔴 HẾT HẠN: ${doc.title} - Cập nhật ngay`);
      } else if (daysRemaining <= 30) {
        alerts.push(`🟠 SẮP HẾT HẠN: ${doc.title} (${daysRemaining} ngày)`);
      }
    }
  });

  // Kiểm tra bình chữa cháy
  checks.forEach(check => {
    if (check.status === 'failed') {
      alerts.push(`🔴 KIỂM TRA THẤT BẠI: Bình chữa cháy tại ${check.extinguisherLocation}`);
    } else if (check.status === 'needs_refill') {
      alerts.push(`🟠 CẦN NẠP LẠI: Bình chữa cháy tại ${check.extinguisherLocation}`);
    }

    const nextCheckDate = new Date(check.nextCheckDate);
    const daysUntilCheck = Math.ceil((nextCheckDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntilCheck < 0) {
      alerts.push(`🔴 KIỂM TRA QUAHẠN: Bình chữa cháy tại ${check.extinguisherLocation}`);
    } else if (daysUntilCheck <= 7) {
      alerts.push(`🟠 KIỂM TRA SẮP HẠN: Bình chữa cháy tại ${check.extinguisherLocation} (${daysUntilCheck} ngày)`);
    }
  });

  // Kiểm tra sơ đồ thoát hiểm
  plans.forEach(plan => {
    const lastUpdated = new Date(plan.lastUpdatedDate);
    const monthsSinceUpdate = Math.floor((today.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60 * 24 * 30));

    if (monthsSinceUpdate > 12) {
      alerts.push(`🟡 CẬP NHẬT SƠ ĐỒ: ${plan.buildingName} - Tầng ${plan.floor} (${monthsSinceUpdate} tháng)`);
    }
  });

  return alerts;
}

/**
 * Thống kê PCCC
 */
export function getPCCCStatistics(documents: PCCCDocument[], checks: ExtinguisherCheck[], drills: FireDrill[]): {
  documentCompletion: Record<PCCCDocumentType, { count: number; complete: number; percentage: number }>;
  extinguisherStatus: { total: number; passed: number; failed: number; needsRefill: number };
  lastDrillDate: string | null;
  drillsThisYear: number;
} {
  const stats = {
    documentCompletion: {} as Record<PCCCDocumentType, { count: number; complete: number; percentage: number }>,
    extinguisherStatus: { total: 0, passed: 0, failed: 0, needsRefill: 0 },
    lastDrillDate: null as string | null,
    drillsThisYear: 0,
  };

  // Document completion
  const types: PCCCDocumentType[] = ['design', 'inspection', 'maintenance', 'evacuation', 'training'];
  types.forEach(type => {
    const typeDocuments = documents.filter(d => d.type === type);
    const completeDocuments = typeDocuments.filter(d => d.status === 'complete');
    stats.documentCompletion[type] = {
      count: typeDocuments.length,
      complete: completeDocuments.length,
      percentage: typeDocuments.length > 0 ? Math.round((completeDocuments.length / typeDocuments.length) * 100) : 0,
    };
  });

  // Extinguisher status
  stats.extinguisherStatus.total = checks.length;
  checks.forEach(check => {
    if (check.status === 'passed') stats.extinguisherStatus.passed++;
    else if (check.status === 'failed') stats.extinguisherStatus.failed++;
    else if (check.status === 'needs_refill') stats.extinguisherStatus.needsRefill++;
  });

  // Fire drills
  if (drills.length > 0) {
    const sortedDrills = [...drills].sort((a, b) => new Date(b.drillDate).getTime() - new Date(a.drillDate).getTime());
    stats.lastDrillDate = sortedDrills[0].drillDate;

    const currentYear = new Date().getFullYear();
    stats.drillsThisYear = drills.filter(d => new Date(d.drillDate).getFullYear() === currentYear).length;
  }

  return stats;
}

/**
 * Dữ liệu mẫu
 */
export const SAMPLE_PCCC_DOCUMENTS: PCCCDocument[] = [
  {
    id: 'PCCC001',
    type: 'design',
    title: 'Hồ sơ Thiết kế PCCC',
    description: 'Hồ sơ thiết kế hệ thống phòng cháy chữa cháy toàn nhà máy',
    fileUrl: 'https://example.com/pccc-design.pdf',
    uploadDate: '2024-01-15',
    lastUpdateDate: '2024-01-15',
    expiryDate: '2027-01-15',
    status: 'complete',
    preparedBy: 'Công ty Tư vấn PCCC ABC',
    approvedBy: 'Giám đốc HSE',
    approvalDate: '2024-01-20',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'PCCC002',
    type: 'inspection',
    title: 'Hồ sơ Kiểm định Định kỳ',
    description: 'Kết quả kiểm định hệ thống PCCC năm 2024',
    uploadDate: '2024-06-01',
    lastUpdateDate: '2024-06-01',
    expiryDate: '2025-06-01',
    status: 'complete',
    preparedBy: 'Đơn vị Kiểm định PCCC XYZ',
    approvedBy: 'Trưởng bộ phận HSE',
    approvalDate: '2024-06-05',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'PCCC003',
    type: 'evacuation',
    title: 'Sơ đồ Thoát hiểm',
    description: 'Sơ đồ thoát hiểm tất cả các tầng',
    uploadDate: '2024-03-01',
    lastUpdateDate: '2024-03-01',
    status: 'complete',
    preparedBy: 'Bộ phận HSE',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'PCCC004',
    type: 'training',
    title: 'Hồ sơ Huấn luyện PCCC',
    description: 'Danh sách nhân viên được huấn luyện PCCC năm 2024',
    uploadDate: '2024-02-01',
    lastUpdateDate: '2024-11-01',
    status: 'complete',
    preparedBy: 'Bộ phận HSE',
    createdAt: new Date().toISOString(),
  },
];

export const SAMPLE_EVACUATION_PLANS: EvacuationPlan[] = [
  {
    id: 'EVP001',
    buildingName: 'Nhà Máy Chính',
    floor: 1,
    areaName: 'Khu Sản Xuất A',
    diagramUrl: 'https://example.com/evacuation-floor1.png',
    exitCount: 3,
    exitLocations: ['Cửa Trước', 'Cửa Bên', 'Cửa Khẩn Cấp'],
    assemblyPoint: 'Sân Trước Nhà Máy',
    assemblyPointLocation: 'Cách nhà máy 50m về phía Bắc',
    capacity: 150,
    lastUpdatedDate: '2024-06-01',
    hotspots: [
      { id: 'HS001', x: 10, y: 10, type: 'exit', label: 'Cửa Trước', description: 'Cửa chính' },
      { id: 'HS002', x: 80, y: 20, type: 'fire_extinguisher', label: 'Bình Chữa Cháy 1', description: 'Loại ABC 4kg' },
      { id: 'HS003', x: 50, y: 50, type: 'alarm', label: 'Báo Động', description: 'Nút báo động khẩn cấp' },
    ],
    createdAt: new Date().toISOString(),
  },
];

/**
 * PCCC Service Class
 */
export class PCCCService {
  private documents: PCCCDocument[] = [];
  private evacuationPlans: EvacuationPlan[] = [];
  private extinguisherChecks: ExtinguisherCheck[] = [];
  private fireDrills: FireDrill[] = [];

  constructor() {
    const storedDocuments = localStorage.getItem('hse_pccc_documents');
    this.documents = storedDocuments ? JSON.parse(storedDocuments) : SAMPLE_PCCC_DOCUMENTS;

    const storedPlans = localStorage.getItem('hse_evacuation_plans');
    this.evacuationPlans = storedPlans ? JSON.parse(storedPlans) : SAMPLE_EVACUATION_PLANS;

    const storedChecks = localStorage.getItem('hse_extinguisher_checks');
    this.extinguisherChecks = storedChecks ? JSON.parse(storedChecks) : [];

    const storedDrills = localStorage.getItem('hse_fire_drills');
    this.fireDrills = storedDrills ? JSON.parse(storedDrills) : [];
  }

  /**
   * Lấy tất cả tài liệu PCCC
   */
  getAllDocuments(): PCCCDocument[] {
    return [...this.documents];
  }

  /**
   * Lấy tài liệu theo loại
   */
  getDocumentsByType(type: PCCCDocumentType): PCCCDocument[] {
    return this.documents.filter(d => d.type === type);
  }

  /**
   * Kiểm tra hoàn thành 5 mục hồ sơ
   */
  checkAllDocumentsComplete(): boolean {
    const types: PCCCDocumentType[] = ['design', 'inspection', 'maintenance', 'evacuation', 'training'];
    return types.every(type => this.documents.some(d => d.type === type && d.status === 'complete'));
  }

  /**
   * Lưu vào localStorage
   */
  private save(): void {
    localStorage.setItem('hse_pccc_documents', JSON.stringify(this.documents));
    localStorage.setItem('hse_evacuation_plans', JSON.stringify(this.evacuationPlans));
    localStorage.setItem('hse_extinguisher_checks', JSON.stringify(this.extinguisherChecks));
    localStorage.setItem('hse_fire_drills', JSON.stringify(this.fireDrills));
  }
}

/**
 * Singleton instance
 */
let pcccService: PCCCService | null = null;

export function getPCCCService(): PCCCService {
  if (!pcccService) {
    pcccService = new PCCCService();
  }
  return pcccService;
}
