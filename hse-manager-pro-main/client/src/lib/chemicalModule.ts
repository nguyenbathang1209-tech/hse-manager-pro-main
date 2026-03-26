/**
 * Chemical Module - HSE Manager Pro
 * Tuân thủ NĐ 113/2017 về quản lý hóa chất
 * 
 * Yêu cầu:
 * - Lưu trữ SDS (Safety Data Sheet) cho tất cả hóa chất
 * - Quản lý tồn kho
 * - Kiểm tra tương thích hóa chất
 * - Cảnh báo hóa chất nguy hiểm
 */

export type HazardClass = 'flammable' | 'toxic' | 'corrosive' | 'oxidizer' | 'explosive' | 'health_hazard' | 'environmental_hazard' | 'other';
export type StorageType = 'cabinet' | 'tank' | 'drum' | 'shelf' | 'special_storage';

export interface Chemical {
  id: string;
  name: string;
  commonName?: string;
  casNumber: string;
  manufacturer: string;
  hazardClass: HazardClass[];
  sdsUrl: string; // URL to Safety Data Sheet
  sdsUploadDate: string;
  sdsExpiryDate?: string;
  physicalForm: 'solid' | 'liquid' | 'gas' | 'mixture';
  storageType: StorageType;
  storageLocation: string;
  maxStorageQuantity: number; // kg hoặc liter
  unit: 'kg' | 'liter' | 'piece';
  ppeCertification?: string;
  firstAidMeasures: string;
  fireExtinguishingMedia: string;
  incompatibleChemicals: string[]; // IDs của hóa chất không tương thích
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChemicalInventory {
  id: string;
  chemicalId: string;
  currentQuantity: number;
  unit: 'kg' | 'liter' | 'piece';
  lastInventoryDate: string;
  expiryDate?: string;
  location: string;
  container: string; // Mô tả bình chứa
  condition: 'good' | 'damaged' | 'leaking' | 'expired';
  notes?: string;
  updatedAt: string;
}

export interface ChemicalCompatibility {
  id: string;
  chemical1Id: string;
  chemical2Id: string;
  compatible: boolean;
  reason?: string;
  separationDistance?: number; // Mét
  notes?: string;
}

export interface ChemicalIncident {
  id: string;
  chemicalId: string;
  incidentDate: string;
  incidentType: 'spill' | 'leak' | 'exposure' | 'fire' | 'other';
  severity: 'minor' | 'moderate' | 'severe';
  description: string;
  affectedArea: string;
  quantitySpilled?: number;
  responseActions: string;
  investigationResult?: string;
  preventiveMeasures?: string;
  reportedBy: string;
  createdAt: string;
}

/**
 * Tạo cảnh báo hóa chất
 */
export function generateChemicalAlerts(chemicals: Chemical[], inventory: ChemicalInventory[]): string[] {
  const alerts: string[] = [];
  const today = new Date();

  inventory.forEach(item => {
    const chemical = chemicals.find(c => c.id === item.chemicalId);
    if (!chemical) return;

    // Cảnh báo SDS hết hạn
    if (chemical.sdsExpiryDate) {
      const sdsExpiry = new Date(chemical.sdsExpiryDate);
      const daysUntilExpiry = Math.ceil((sdsExpiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      if (daysUntilExpiry < 0) {
        alerts.push(`🔴 SDS HẾT HẠN: ${chemical.name} - Cập nhật ngay`);
      } else if (daysUntilExpiry <= 30) {
        alerts.push(`🟠 SDS SẮP HẾT HẠN: ${chemical.name} (${daysUntilExpiry} ngày)`);
      }
    }

    // Cảnh báo hóa chất hết hạn
    if (item.expiryDate) {
      const expiry = new Date(item.expiryDate);
      const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      if (daysUntilExpiry < 0) {
        alerts.push(`🔴 HÓA CHẤT HẾT HẠN: ${chemical.name} tại ${item.location} - Xử lý ngay`);
      } else if (daysUntilExpiry <= 7) {
        alerts.push(`🟠 HÓA CHẤT SẮP HẾT HẠN: ${chemical.name} (${daysUntilExpiry} ngày)`);
      }
    }

    // Cảnh báo bình chứa hỏng
    if (item.condition !== 'good') {
      alerts.push(`🔴 BÌNH CHỨA HỎ NG: ${chemical.name} tại ${item.location} - Kiểm tra ngay`);
    }

    // Cảnh báo vượt quá lượng lưu trữ tối đa
    if (item.currentQuantity > chemical.maxStorageQuantity) {
      alerts.push(`🟠 VƯỢT QUÁ LƯU TRỮ: ${chemical.name} (${item.currentQuantity}/${chemical.maxStorageQuantity} ${item.unit})`);
    }

    // Cảnh báo hóa chất nguy hiểm
    if (chemical.hazardClass.includes('flammable') || chemical.hazardClass.includes('explosive')) {
      alerts.push(`🟠 HÓA CHẤT NGUY HIỂM: ${chemical.name} - Kiểm tra điều kiện lưu trữ`);
    }
  });

  return alerts;
}

/**
 * Kiểm tra tương thích hóa chất
 */
export function checkChemicalCompatibility(
  chemicalId1: string,
  chemicalId2: string,
  compatibilities: ChemicalCompatibility[]
): { compatible: boolean; reason?: string; separationDistance?: number } {
  const compatibility = compatibilities.find(
    c => (c.chemical1Id === chemicalId1 && c.chemical2Id === chemicalId2) ||
         (c.chemical1Id === chemicalId2 && c.chemical2Id === chemicalId1)
  );

  if (!compatibility) {
    return { compatible: true }; // Mặc định tương thích nếu không có thông tin
  }

  return {
    compatible: compatibility.compatible,
    reason: compatibility.reason,
    separationDistance: compatibility.separationDistance,
  };
}

/**
 * Thống kê hóa chất
 */
export function getChemicalStatistics(chemicals: Chemical[], inventory: ChemicalInventory[], incidents: ChemicalIncident[]): {
  totalChemicals: number;
  byHazardClass: Record<HazardClass, number>;
  byStorageType: Record<StorageType, number>;
  expiredChemicals: number;
  incidentsThisYear: number;
  highRiskChemicals: number;
} {
  const today = new Date();
  const stats = {
    totalChemicals: chemicals.length,
    byHazardClass: {} as Record<HazardClass, number>,
    byStorageType: {} as Record<StorageType, number>,
    expiredChemicals: 0,
    incidentsThisYear: 0,
    highRiskChemicals: 0,
  };

  // By hazard class
  chemicals.forEach(chemical => {
    chemical.hazardClass.forEach(hazard => {
      stats.byHazardClass[hazard] = (stats.byHazardClass[hazard] || 0) + 1;
    });

    // By storage type
    stats.byStorageType[chemical.storageType] = (stats.byStorageType[chemical.storageType] || 0) + 1;

    // High risk chemicals
    if (chemical.hazardClass.includes('flammable') || chemical.hazardClass.includes('toxic') || chemical.hazardClass.includes('explosive')) {
      stats.highRiskChemicals++;
    }
  });

  // Expired chemicals
  inventory.forEach(item => {
    if (item.expiryDate) {
      const expiry = new Date(item.expiryDate);
      if (expiry < today) {
        stats.expiredChemicals++;
      }
    }
  });

  // Incidents this year
  const currentYear = new Date().getFullYear();
  stats.incidentsThisYear = incidents.filter(i => new Date(i.incidentDate).getFullYear() === currentYear).length;

  return stats;
}

/**
 * Dữ liệu mẫu
 */
export const SAMPLE_CHEMICALS: Chemical[] = [
  {
    id: 'CHEM001',
    name: 'Xăng (Gasoline)',
    commonName: 'Petrol',
    casNumber: '86290-81-5',
    manufacturer: 'PetroVietnam',
    hazardClass: ['flammable', 'health_hazard'],
    sdsUrl: 'https://example.com/sds/gasoline.pdf',
    sdsUploadDate: '2024-01-01',
    sdsExpiryDate: '2026-01-01',
    physicalForm: 'liquid',
    storageType: 'tank',
    storageLocation: 'Khu A - Bể Xăng',
    maxStorageQuantity: 5000,
    unit: 'liter',
    firstAidMeasures: 'Rửa bằng nước, gọi bác sĩ nếu cần',
    fireExtinguishingMedia: 'Bột khô, CO2, bọt',
    incompatibleChemicals: ['CHEM002', 'CHEM003'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'CHEM002',
    name: 'Axit Sunfuric (Sulfuric Acid)',
    casNumber: '7664-93-9',
    manufacturer: 'Vinachem',
    hazardClass: ['corrosive', 'health_hazard'],
    sdsUrl: 'https://example.com/sds/sulfuric-acid.pdf',
    sdsUploadDate: '2024-02-01',
    physicalForm: 'liquid',
    storageType: 'cabinet',
    storageLocation: 'Khu B - Tủ Hóa Chất',
    maxStorageQuantity: 100,
    unit: 'kg',
    firstAidMeasures: 'Rửa bằng nước nhiều, gọi cấp cứu',
    fireExtinguishingMedia: 'Nước (từ xa), bột khô',
    incompatibleChemicals: ['CHEM001'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'CHEM003',
    name: 'Dung Dịch Tẩy Rửa',
    commonName: 'Cleaner',
    casNumber: '68411-97-2',
    manufacturer: 'Công Ty Hóa Chất ABC',
    hazardClass: ['health_hazard'],
    sdsUrl: 'https://example.com/sds/cleaner.pdf',
    sdsUploadDate: '2024-03-01',
    physicalForm: 'liquid',
    storageType: 'shelf',
    storageLocation: 'Khu C - Kho Hóa Chất',
    maxStorageQuantity: 200,
    unit: 'liter',
    firstAidMeasures: 'Rửa bằng nước',
    fireExtinguishingMedia: 'Nước, bột khô',
    incompatibleChemicals: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/**
 * Chemical Service Class
 */
export class ChemicalService {
  private chemicals: Chemical[] = [];
  private inventory: ChemicalInventory[] = [];
  private compatibilities: ChemicalCompatibility[] = [];
  private incidents: ChemicalIncident[] = [];

  constructor() {
    const storedChemicals = localStorage.getItem('hse_chemicals');
    this.chemicals = storedChemicals ? JSON.parse(storedChemicals) : SAMPLE_CHEMICALS;

    const storedInventory = localStorage.getItem('hse_chemical_inventory');
    this.inventory = storedInventory ? JSON.parse(storedInventory) : [];

    const storedCompatibilities = localStorage.getItem('hse_chemical_compatibilities');
    this.compatibilities = storedCompatibilities ? JSON.parse(storedCompatibilities) : [];

    const storedIncidents = localStorage.getItem('hse_chemical_incidents');
    this.incidents = storedIncidents ? JSON.parse(storedIncidents) : [];
  }

  /**
   * Lấy tất cả hóa chất
   */
  getAllChemicals(): Chemical[] {
    return [...this.chemicals];
  }

  /**
   * Lấy hóa chất theo loại nguy hiểm
   */
  getChemicalsByHazardClass(hazardClass: HazardClass): Chemical[] {
    return this.chemicals.filter(c => c.hazardClass.includes(hazardClass));
  }

  /**
   * Lấy tồn kho hóa chất
   */
  getInventoryForChemical(chemicalId: string): ChemicalInventory[] {
    return this.inventory.filter(i => i.chemicalId === chemicalId);
  }

  /**
   * Lưu vào localStorage
   */
  private save(): void {
    localStorage.setItem('hse_chemicals', JSON.stringify(this.chemicals));
    localStorage.setItem('hse_chemical_inventory', JSON.stringify(this.inventory));
    localStorage.setItem('hse_chemical_compatibilities', JSON.stringify(this.compatibilities));
    localStorage.setItem('hse_chemical_incidents', JSON.stringify(this.incidents));
  }
}

/**
 * Singleton instance
 */
let chemicalService: ChemicalService | null = null;

export function getChemicalService(): ChemicalService {
  if (!chemicalService) {
    chemicalService = new ChemicalService();
  }
  return chemicalService;
}
