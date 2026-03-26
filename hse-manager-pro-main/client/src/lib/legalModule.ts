/**
 * Legal Module - HSE Manager Pro
 * Quản lý pháp luật Việt Nam theo ISO 45001:2018
 * Hỗ trợ: Luật, Nghị định, Thông tư, QCVN
 */

export type LegalType = 'law' | 'decree' | 'circular' | 'qcvn' | 'standard';
export type LegalField = 'labor_safety' | 'fire_safety' | 'chemical' | 'environment' | 'occupational_health' | 'general';
export type ComplianceStatus = 'compliant' | 'partial' | 'non_compliant' | 'not_applicable';

export interface LegalDocument {
  id: string;
  number: string; // Số hiệu (VD: Nghị định 44/2016/NĐ-CP)
  title: string; // Tên văn bản
  type: LegalType; // Loại: Luật, NĐ, TT, QCVN
  field: LegalField; // Lĩnh vực: ATLĐ, PCCC, Hóa chất, Môi trường
  issuedDate: string; // Ngày ban hành (YYYY-MM-DD)
  effectiveDate: string; // Ngày hiệu lực (YYYY-MM-DD)
  expiryDate?: string; // Ngày hết hiệu lực (nếu có)
  status: 'active' | 'expired' | 'upcoming';
  url?: string; // Link tới văn bản gốc
  summary: string; // Tóm tắt nội dung
  requirements: string[]; // Danh sách yêu cầu chính
  affectedDepartments?: string[]; // Bộ phận bị ảnh hưởng
  complianceStatus: ComplianceStatus; // Trạng thái tuân thủ
  actionItems?: ActionItem[]; // Danh sách việc cần làm
  lastReviewDate?: string;
  nextReviewDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActionItem {
  id: string;
  title: string;
  description: string;
  relatedLegal: string; // ID của văn bản pháp luật
  priority: 'high' | 'medium' | 'low';
  deadline: string;
  assignedTo?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  createdAt: string;
}

export interface ComplianceMatrix {
  field: LegalField;
  totalRequirements: number;
  compliantCount: number;
  partialCount: number;
  nonCompliantCount: number;
  compliancePercentage: number; // 0-100
  status: 'green' | 'yellow' | 'red'; // Xanh/Vàng/Đỏ
}

/**
 * Dữ liệu mẫu các văn bản pháp luật Việt Nam quan trọng
 */
export const SAMPLE_LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    id: 'LEGAL001',
    number: 'Luật ATLĐ 2015',
    title: 'Luật An toàn, Vệ sinh Lao động năm 2015',
    type: 'law',
    field: 'labor_safety',
    issuedDate: '2015-06-20',
    effectiveDate: '2016-01-01',
    status: 'active',
    url: 'https://example.com/law-2015',
    summary: 'Luật cơ bản về an toàn, vệ sinh lao động tại Việt Nam',
    requirements: [
      'Lập kế hoạch ATLĐ hàng năm',
      'Đào tạo ATLĐ cho tất cả nhân viên',
      'Cung cấp thiết bị bảo vệ cá nhân',
      'Báo cáo tai nạn lao động',
      'Kiểm tra định kỳ điều kiện làm việc',
    ],
    affectedDepartments: ['HR', 'HSE', 'Operations'],
    complianceStatus: 'compliant',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'LEGAL002',
    number: 'NĐ 44/2016/NĐ-CP',
    title: 'Nghị định quy định chi tiết thi hành Luật ATLĐ',
    type: 'decree',
    field: 'labor_safety',
    issuedDate: '2016-05-18',
    effectiveDate: '2016-07-01',
    status: 'active',
    url: 'https://example.com/decree-44',
    summary: 'Quy định chi tiết về huấn luyện, kiểm định thiết bị, báo cáo tai nạn',
    requirements: [
      'Phân nhóm huấn luyện (6 nhóm)',
      'Thời hạn huấn luyện: Nhóm 1,2,5,6 = 2 năm; Nhóm 3 = 1 năm',
      'Kiểm định thiết bị áp lực định kỳ',
      'Báo cáo tai nạn trong 24 giờ',
    ],
    affectedDepartments: ['HR', 'HSE', 'Training'],
    complianceStatus: 'partial',
    actionItems: [
      {
        id: 'ACT001',
        title: 'Cập nhật danh sách nhân viên nhóm 3',
        description: 'Xác định và cập nhật danh sách nhân viên nhóm 3 cần huấn luyện lại',
        relatedLegal: 'LEGAL002',
        priority: 'high',
        deadline: '2025-04-15',
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'LEGAL003',
    number: 'NĐ 136/2020/NĐ-CP',
    title: 'Nghị định về phòng cháy, chữa cháy',
    type: 'decree',
    field: 'fire_safety',
    issuedDate: '2020-11-13',
    effectiveDate: '2021-01-01',
    status: 'active',
    url: 'https://example.com/decree-136',
    summary: 'Quy định về phòng cháy, chữa cháy tại các cơ sở sản xuất kinh doanh',
    requirements: [
      'Lập hồ sơ PCCC 5 mục',
      'Kiểm tra bình chữa cháy hàng tháng',
      'Diễn tập PCCC hàng năm',
      'Đào tạo PCCC cho nhân viên',
    ],
    affectedDepartments: ['HSE', 'Operations'],
    complianceStatus: 'compliant',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'LEGAL004',
    number: 'NĐ 113/2017/NĐ-CP',
    title: 'Nghị định quản lý hóa chất nguy hiểm',
    type: 'decree',
    field: 'chemical',
    issuedDate: '2017-10-09',
    effectiveDate: '2018-01-01',
    status: 'active',
    url: 'https://example.com/decree-113',
    summary: 'Quy định về quản lý hóa chất nguy hiểm, SDS, khai báo hóa chất',
    requirements: [
      'Lưu trữ SDS cho tất cả hóa chất',
      'Khai báo hóa chất nguy hiểm hàng năm (30/6)',
      'Quản lý tồn kho hóa chất',
      'Cảnh báo tương thích hóa chất',
    ],
    affectedDepartments: ['HSE', 'Warehouse', 'Production'],
    complianceStatus: 'non_compliant',
    actionItems: [
      {
        id: 'ACT002',
        title: 'Cập nhật SDS cho tất cả hóa chất',
        description: 'Thu thập và lưu trữ SDS cho tất cả hóa chất đang sử dụng',
        relatedLegal: 'LEGAL004',
        priority: 'high',
        deadline: '2025-03-31',
        status: 'in_progress',
        createdAt: new Date().toISOString(),
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

/**
 * Tính toán trạng thái tuân thủ dựa trên action items
 */
export function calculateComplianceStatus(document: LegalDocument): ComplianceStatus {
  if (!document.actionItems || document.actionItems.length === 0) {
    return 'compliant';
  }

  const completedCount = document.actionItems.filter(a => a.status === 'completed').length;
  const totalCount = document.actionItems.length;
  const percentage = (completedCount / totalCount) * 100;

  if (percentage === 100) return 'compliant';
  if (percentage >= 50) return 'partial';
  return 'non_compliant';
}

/**
 * Tính toán ma trận tuân thủ theo lĩnh vực
 */
export function calculateComplianceMatrix(documents: LegalDocument[]): ComplianceMatrix[] {
  const fields: LegalField[] = ['labor_safety', 'fire_safety', 'chemical', 'environment', 'occupational_health'];
  
  return fields.map(field => {
    const fieldDocs = documents.filter(d => d.field === field);
    
    if (fieldDocs.length === 0) {
      return {
        field,
        totalRequirements: 0,
        compliantCount: 0,
        partialCount: 0,
        nonCompliantCount: 0,
        compliancePercentage: 0,
        status: 'yellow' as const,
      };
    }

    const compliantCount = fieldDocs.filter(d => d.complianceStatus === 'compliant').length;
    const partialCount = fieldDocs.filter(d => d.complianceStatus === 'partial').length;
    const nonCompliantCount = fieldDocs.filter(d => d.complianceStatus === 'non_compliant').length;
    const totalRequirements = fieldDocs.length;
    const compliancePercentage = (compliantCount / totalRequirements) * 100;

    let status: 'green' | 'yellow' | 'red';
    if (compliancePercentage >= 80) status = 'green';
    else if (compliancePercentage >= 50) status = 'yellow';
    else status = 'red';

    return {
      field,
      totalRequirements,
      compliantCount,
      partialCount,
      nonCompliantCount,
      compliancePercentage,
      status,
    };
  });
}

/**
 * Kiểm tra các văn bản sắp hết hiệu lực
 */
export function getExpiringDocuments(documents: LegalDocument[], daysThreshold: number = 90): LegalDocument[] {
  const now = new Date();
  const thresholdDate = new Date(now.getTime() + daysThreshold * 24 * 60 * 60 * 1000);

  return documents.filter(doc => {
    if (doc.expiryDate) {
      const expiryDate = new Date(doc.expiryDate);
      return expiryDate <= thresholdDate && expiryDate > now;
    }
    return false;
  });
}

/**
 * Tính ngày còn lại cho một văn bản
 */
export function getDaysRemaining(expiryDate: string): number {
  const now = new Date();
  const expiry = new Date(expiryDate);
  const diffTime = expiry.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}
