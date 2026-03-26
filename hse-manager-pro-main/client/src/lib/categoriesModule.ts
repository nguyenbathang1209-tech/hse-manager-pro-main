/**
 * HSE Categories Module - HSE Manager Pro
 * Quản lý 42 hạng mục HSE theo tiêu chuẩn quốc tế
 */

export type CategoryGroup = 'environment' | 'health' | 'safety' | 'emergency' | 'general';
export type ComplianceStatus = 'compliant' | 'warning' | 'non_compliant';
export type InspectionFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export interface HSECategory {
  id: string;
  code: string; // CAT001-CAT042
  nameEn: string;
  nameVi: string;
  description: string;
  group: CategoryGroup;
  owner: string; // Người phụ trách
  inspectionFrequency: InspectionFrequency;
  lastInspectionDate?: string;
  nextInspectionDate?: string;
  complianceStatus: ComplianceStatus;
  complianceScore: number; // 0-100%
  openFindings: number;
  requiredPermits?: string[];
  trainingRequirements?: string[];
  relatedDocuments?: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryChecklist {
  id: string;
  categoryId: string;
  categoryCode: string;
  title: string;
  description: string;
  items: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistItem {
  id: string;
  order: number;
  text: string;
  required: boolean;
  notes?: string;
}

export interface CategoryInspection {
  id: string;
  categoryId: string;
  categoryCode: string;
  inspectionDate: string;
  inspector: string;
  checklistId: string;
  results: ChecklistItemResult[];
  overallStatus: 'passed' | 'failed' | 'partial';
  findings: string;
  recommendations: string;
  nextInspectionDate: string;
  attachments?: string[];
  createdAt: string;
}

export interface ChecklistItemResult {
  checklistItemId: string;
  completed: boolean;
  notes?: string;
}

/**
 * Danh sách 42 hạng mục HSE
 */
export const HSE_CATEGORIES: HSECategory[] = [
  // Environment (8)
  {
    id: 'CAT001E', code: 'CAT02', nameEn: 'Aboveground and Underground Storage Tanks', nameVi: 'Bồn Chứa Trên Mặt Đất & Dưới Lòng Đất',
    description: 'Quản lý an toàn bồn chứa AST & UST', group: 'environment', owner: 'Trưởng bộ phận Utilities',
    inspectionFrequency: 'yearly', complianceStatus: 'compliant', complianceScore: 85, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT002E', code: 'CAT03', nameEn: 'Air Emissions', nameVi: 'Phát Thải Không Khí',
    description: 'Kiểm soát và giám sát phát thải không khí', group: 'environment', owner: 'Trưởng bộ phận Môi trường',
    inspectionFrequency: 'quarterly', complianceStatus: 'compliant', complianceScore: 90, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT003E', code: 'CAT06', nameEn: 'Hazardous Waste', nameVi: 'Chất Thải Nguy Hiểm',
    description: 'Quản lý chất thải nguy hiểm', group: 'environment', owner: 'Trưởng bộ phận Môi trường',
    inspectionFrequency: 'monthly', complianceStatus: 'warning', complianceScore: 70, openFindings: 2, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT004E', code: 'CAT08', nameEn: 'Solid Waste', nameVi: 'Chất Thải Rắn',
    description: 'Quản lý chất thải rắn', group: 'environment', owner: 'Trưởng bộ phận Môi trường',
    inspectionFrequency: 'weekly', complianceStatus: 'compliant', complianceScore: 88, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT005E', code: 'CAT09', nameEn: 'Wastewater', nameVi: 'Nước Thải',
    description: 'Quản lý nước thải', group: 'environment', owner: 'Trưởng bộ phận Xử lý Nước',
    inspectionFrequency: 'weekly', complianceStatus: 'compliant', complianceScore: 92, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT006E', code: 'CAT10', nameEn: 'Nanomaterial Management', nameVi: 'Quản Lý Vật Liệu Nano',
    description: 'Quản lý vật liệu nano', group: 'environment', owner: 'Trưởng bộ phận R&D',
    inspectionFrequency: 'quarterly', complianceStatus: 'compliant', complianceScore: 80, openFindings: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT007E', code: 'CAT07', nameEn: 'Polychlorinated Biphenyls (PCB)', nameVi: 'Hợp Chất Nhị Phenyl Clo Hóa',
    description: 'Quản lý PCB', group: 'environment', owner: 'Trưởng bộ phận Môi trường',
    inspectionFrequency: 'yearly', complianceStatus: 'compliant', complianceScore: 95, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT008E', code: 'CAT35', nameEn: 'Drinking Water', nameVi: 'Nước Uống',
    description: 'Quản lý nước uống sạch', group: 'environment', owner: 'Trưởng bộ phận Utilities',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 93, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },

  // Health (8)
  {
    id: 'CAT009H', code: 'CAT04', nameEn: 'Asbestos', nameVi: 'Amiăng',
    description: 'Quản lý amiăng', group: 'health', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'yearly', complianceStatus: 'compliant', complianceScore: 100, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT010H', code: 'CAT11', nameEn: 'Ergonomics', nameVi: 'Công Học',
    description: 'Đánh giá và cải thiện công học', group: 'health', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'quarterly', complianceStatus: 'warning', complianceScore: 75, openFindings: 3, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT011H', code: 'CAT14', nameEn: 'Radiation', nameVi: 'Bức Xạ',
    description: 'Quản lý bức xạ', group: 'health', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'yearly', complianceStatus: 'compliant', complianceScore: 90, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT012H', code: 'CAT15', nameEn: 'Occupational Exposure Limit (OEL)', nameVi: 'Giới Hạn Tiếp Xúc Nghề Nghiệp',
    description: 'Giám sát OEL', group: 'health', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'quarterly', complianceStatus: 'compliant', complianceScore: 88, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT013H', code: 'CAT16', nameEn: 'Occupational Noise', nameVi: 'Tiếng Ồn Nghề Nghiệp',
    description: 'Kiểm soát tiếng ồn', group: 'health', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'quarterly', complianceStatus: 'compliant', complianceScore: 85, openFindings: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT014H', code: 'CAT18', nameEn: 'Respiratory Protection', nameVi: 'Bảo Vệ Hô Hấp',
    description: 'Quản lý bảo vệ hô hấp', group: 'health', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 92, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT015H', code: 'CAT29', nameEn: 'Bloodborne Pathogens', nameVi: 'Mầm Bệnh Qua Đường Máu',
    description: 'Quản lý mầm bệnh qua đường máu', group: 'health', owner: 'Trưởng bộ phận Y Tế',
    inspectionFrequency: 'yearly', complianceStatus: 'compliant', complianceScore: 95, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT016H', code: 'CAT38', nameEn: 'Occupational Health Assessment', nameVi: 'Đánh Giá Sức Khỏe Nghề Nghiệp',
    description: 'Đánh giá danh mục nghề nặng nhọc độc hại', group: 'health', owner: 'Trưởng bộ phận Y Tế',
    inspectionFrequency: 'yearly', complianceStatus: 'compliant', complianceScore: 88, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },

  // Safety (14)
  {
    id: 'CAT017S', code: 'CAT13', nameEn: 'Machine Guarding', nameVi: 'Bảo Vệ Máy Móc',
    description: 'Bảo vệ máy móc', group: 'safety', owner: 'Trưởng bộ phận Sản Xuất',
    inspectionFrequency: 'monthly', complianceStatus: 'warning', complianceScore: 78, openFindings: 4, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT018S', code: 'CAT19', nameEn: 'Laser Safety', nameVi: 'An Toàn Tia Laser',
    description: 'Quản lý an toàn tia laser', group: 'safety', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'yearly', complianceStatus: 'compliant', complianceScore: 90, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT019S', code: 'CAT22', nameEn: 'Confined Space', nameVi: 'Không Gian Kín',
    description: 'Quản lý công việc trong không gian kín', group: 'safety', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 92, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT020S', code: 'CAT24', nameEn: 'Control of Hazardous Energy (LOTO)', nameVi: 'Kiểm Soát Năng Lượng Nguy Hiểm',
    description: 'LOTO - Lockout/Tagout', group: 'safety', owner: 'Trưởng bộ phận Bảo Trì',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 88, openFindings: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT021S', code: 'CAT25', nameEn: 'Electrical Safety', nameVi: 'An Toàn Điện',
    description: 'An toàn điện', group: 'safety', owner: 'Trưởng bộ phận Điện',
    inspectionFrequency: 'quarterly', complianceStatus: 'compliant', complianceScore: 91, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT022S', code: 'CAT26', nameEn: 'Fall Protection', nameVi: 'Bảo Vệ Chống Rơi',
    description: 'Bảo vệ chống rơi', group: 'safety', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'quarterly', complianceStatus: 'warning', complianceScore: 72, openFindings: 5, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT023S', code: 'CAT27', nameEn: 'Maintenance Safety', nameVi: 'An Toàn Bảo Trì',
    description: 'An toàn trong bảo trì', group: 'safety', owner: 'Trưởng bộ phận Bảo Trì',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 85, openFindings: 2, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT024S', code: 'CAT28', nameEn: 'Powered Motor Vehicle', nameVi: 'Xe Cơ Giới',
    description: 'An toàn xe cơ giới', group: 'safety', owner: 'Trưởng bộ phận Logistics',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 87, openFindings: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT025S', code: 'CAT34', nameEn: 'Pressure Vessels', nameVi: 'Thiết Bị Áp Lực',
    description: 'Quản lý thiết bị áp lực', group: 'safety', owner: 'Trưởng bộ phận Utilities',
    inspectionFrequency: 'yearly', complianceStatus: 'compliant', complianceScore: 93, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT026S', code: 'CAT40', nameEn: 'Pallet Rack Safety', nameVi: 'An Toàn Kệ Pallet',
    description: 'An toàn kệ pallet', group: 'safety', owner: 'Trưởng bộ phận Kho',
    inspectionFrequency: 'quarterly', complianceStatus: 'compliant', complianceScore: 89, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT027S', code: 'CAT41', nameEn: 'Lighting Management', nameVi: 'Quản Lý Chiếu Sáng',
    description: 'Quản lý chiếu sáng', group: 'safety', owner: 'Trưởng bộ phận Facilities',
    inspectionFrequency: 'quarterly', complianceStatus: 'compliant', complianceScore: 86, openFindings: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT028S', code: 'CAT39', nameEn: 'Job Hazard Analysis (JHA)', nameVi: 'Phân Tích Rủi Ro Công Việc',
    description: 'JHA - Phân tích rủi ro công việc', group: 'safety', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'monthly', complianceStatus: 'warning', complianceScore: 68, openFindings: 8, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT029S', code: 'CAT23', nameEn: 'Contractor Safety', nameVi: 'An Toàn Nhà Thầu',
    description: 'Quản lý an toàn nhà thầu', group: 'safety', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 84, openFindings: 2, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT030S', code: 'CAT21', nameEn: 'Building Structure Safety', nameVi: 'An Toàn Kết Cấu Nhà',
    description: 'An toàn kết cấu nhà', group: 'safety', owner: 'Trưởng bộ phận Facilities',
    inspectionFrequency: 'yearly', complianceStatus: 'compliant', complianceScore: 91, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT031S', code: 'CAT20', nameEn: 'Traffic & Vehicle Management', nameVi: 'Quản Lý Giao Thông & Xe',
    description: 'Quản lý giao thông và xe', group: 'safety', owner: 'Trưởng bộ phận Logistics',
    inspectionFrequency: 'weekly', complianceStatus: 'compliant', complianceScore: 82, openFindings: 3, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },

  // Emergency (3)
  {
    id: 'CAT032E', code: 'CAT30', nameEn: 'Emergency Action', nameVi: 'Kế Hoạch Ứng Phó Khẩn Cấp',
    description: 'Kế hoạch ứng phó khẩn cấp', group: 'emergency', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'quarterly', complianceStatus: 'compliant', complianceScore: 90, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT033E', code: 'CAT31', nameEn: 'Fire Safety Management', nameVi: 'Quản Lý An Toàn Cháy',
    description: 'Quản lý an toàn cháy', group: 'emergency', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 94, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT034E', code: 'CAT32', nameEn: 'Medical Services & First Aid', nameVi: 'Dịch Vụ Y Tế & Sơ Cứu',
    description: 'Dịch vụ y tế và sơ cứu', group: 'emergency', owner: 'Trưởng bộ phận Y Tế',
    inspectionFrequency: 'quarterly', complianceStatus: 'compliant', complianceScore: 92, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },

  // General (9)
  {
    id: 'CAT035G', code: 'CAT01', nameEn: 'HSE Management', nameVi: 'Quản Lý HSE',
    description: 'Quản lý HSE tổng quát', group: 'general', owner: 'Giám đốc HSE',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 89, openFindings: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT036G', code: 'CAT05', nameEn: 'Hazardous Materials', nameVi: 'Vật Liệu Nguy Hiểm',
    description: 'Quản lý vật liệu nguy hiểm', group: 'general', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 87, openFindings: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT037G', code: 'CAT12', nameEn: 'General Work Environment', nameVi: 'Môi Trường Làm Việc Chung',
    description: 'Môi trường làm việc chung', group: 'general', owner: 'Trưởng bộ phận Facilities',
    inspectionFrequency: 'weekly', complianceStatus: 'compliant', complianceScore: 85, openFindings: 2, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT038G', code: 'CAT17', nameEn: 'Personal Protective Equipment (PPE)', nameVi: 'Thiết Bị Bảo Vệ Cá Nhân',
    description: 'Quản lý PPE', group: 'general', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 91, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT039G', code: 'CAT33', nameEn: 'Canteen', nameVi: 'Căn Tin',
    description: 'Quản lý an toàn căn tin', group: 'general', owner: 'Trưởng bộ phận Căn Tin',
    inspectionFrequency: 'weekly', complianceStatus: 'compliant', complianceScore: 88, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT040G', code: 'CAT37', nameEn: 'HSE Committee', nameVi: 'Ban HSE',
    description: 'Ban HSE công ty', group: 'general', owner: 'Giám đốc HSE',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 90, openFindings: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT041G', code: 'CAT36', nameEn: 'Chemical Safety', nameVi: 'An Toàn Hóa Chất',
    description: 'An toàn hóa chất', group: 'general', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'monthly', complianceStatus: 'compliant', complianceScore: 86, openFindings: 2, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
  {
    id: 'CAT042G', code: 'CAT42', nameEn: 'Safety Communications', nameVi: 'Truyền Thông An Toàn',
    description: 'Truyền thông an toàn', group: 'general', owner: 'Trưởng bộ phận HSE',
    inspectionFrequency: 'weekly', complianceStatus: 'compliant', complianceScore: 84, openFindings: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  },
];

/**
 * Categories Service Class
 */
export class CategoriesService {
  private categories: HSECategory[] = [];
  private checklists: CategoryChecklist[] = [];
  private inspections: CategoryInspection[] = [];

  constructor() {
    const stored = localStorage.getItem('hse_categories');
    this.categories = stored ? JSON.parse(stored) : HSE_CATEGORIES;

    const storedChecklists = localStorage.getItem('hse_category_checklists');
    this.checklists = storedChecklists ? JSON.parse(storedChecklists) : [];

    const storedInspections = localStorage.getItem('hse_category_inspections');
    this.inspections = storedInspections ? JSON.parse(storedInspections) : [];
  }

  /**
   * Lấy tất cả hạng mục
   */
  getAllCategories(): HSECategory[] {
    return [...this.categories];
  }

  /**
   * Lấy hạng mục theo nhóm
   */
  getCategoriesByGroup(group: CategoryGroup): HSECategory[] {
    return this.categories.filter(c => c.group === group);
  }

  /**
   * Lấy hạng mục cần kiểm tra
   */
  getCategoriesDueForInspection(): HSECategory[] {
    const today = new Date();
    return this.categories.filter(c => {
      if (!c.nextInspectionDate) return true;
      return new Date(c.nextInspectionDate) <= today;
    });
  }

  /**
   * Tính toán compliance score trung bình
   */
  getAverageComplianceScore(): number {
    if (this.categories.length === 0) return 0;
    const total = this.categories.reduce((sum, c) => sum + c.complianceScore, 0);
    return Math.round(total / this.categories.length);
  }

  /**
   * Lưu vào localStorage
   */
  private save(): void {
    localStorage.setItem('hse_categories', JSON.stringify(this.categories));
    localStorage.setItem('hse_category_checklists', JSON.stringify(this.checklists));
    localStorage.setItem('hse_category_inspections', JSON.stringify(this.inspections));
  }
}

/**
 * Singleton instance
 */
let categoriesService: CategoriesService | null = null;

export function getCategoriesService(): CategoriesService {
  if (!categoriesService) {
    categoriesService = new CategoriesService();
  }
  return categoriesService;
}
