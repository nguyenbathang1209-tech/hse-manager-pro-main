/**
 * Smart Legal Compliance Module
 * Quản lý pháp luật, auto-update, AI analysis, cảnh báo thông minh
 */

export type LegalDocumentType = 'luat' | 'nghi_dinh' | 'thong_tu' | 'qcvn' | 'huong_dan';
export type LegalField = 'atld' | 'pccc' | 'hoa_chat' | 'moi_truong' | 'suc_khoe';
export type ImpactLevel = 'low' | 'medium' | 'high' | 'critical';

export interface LegalDocument {
  id: string;
  name_vi: string;
  name_en: string;
  name_zh: string;
  number: string;
  type: LegalDocumentType;
  typeLabel_vi: string;
  typeLabel_en: string;
  typeLabel_zh: string;
  field: LegalField;
  issuedDate: string;
  effectiveDate: string;
  expiryDate: string | null;
  replaces?: string;
  content_vi: string;
  content_en: string;
  content_zh: string;
  impactLevel: ImpactLevel;
  affectedCategories: string[];
  actionItems: ActionItem[];
  complianceStatus: 'compliant' | 'partial' | 'non_compliant' | 'not_started';
  lastReviewDate: string;
  nextReviewDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActionItem {
  id: string;
  title_vi: string;
  title_en: string;
  description_vi: string;
  description_en: string;
  dueDate: string;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  responsible: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  relatedLaw: string;
}

export interface ComplianceMatrix {
  field: LegalField;
  totalDocuments: number;
  compliantCount: number;
  partialCount: number;
  nonCompliantCount: number;
  compliancePercentage: number;
  status: 'green' | 'yellow' | 'red';
}

/**
 * Smart Legal Compliance Service
 */
export class SmartLegalComplianceService {
  private documents: Map<string, LegalDocument> = new Map();
  private actionItems: Map<string, ActionItem> = new Map();
  private updateCheckInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeSampleDocuments();
  }

  /**
   * Initialize sample legal documents
   */
  private initializeSampleDocuments() {
    const sampleDocs: LegalDocument[] = [
      {
        id: 'LEG001',
        name_vi: 'Luật Lao động 2015',
        name_en: 'Labor Law 2015',
        name_zh: '2015年劳动法',
        number: 'Luật 10/2012/QH13',
        type: 'luat',
        typeLabel_vi: 'Luật',
        typeLabel_en: 'Law',
        typeLabel_zh: '法律',
        field: 'atld',
        issuedDate: '2012-06-18',
        effectiveDate: '2013-01-01',
        expiryDate: null,
        content_vi: 'Quy định về quyền lao động, an toàn lao động',
        content_en: 'Regulations on labor rights and occupational safety',
        content_zh: '关于劳动权利和职业安全的规定',
        impactLevel: 'critical',
        affectedCategories: ['CAT001', 'CAT005', 'CAT013'],
        actionItems: [],
        complianceStatus: 'compliant',
        lastReviewDate: '2025-01-15',
        nextReviewDate: '2025-07-15',
        createdAt: '2025-01-01',
        updatedAt: '2025-01-20',
      },
      {
        id: 'LEG002',
        name_vi: 'Nghị định 44/2016/NĐ-CP về an toàn lao động',
        name_en: 'Decree 44/2016/ND-CP on Occupational Safety',
        name_zh: '2016年第44号法令关于职业安全',
        number: '44/2016/NĐ-CP',
        type: 'nghi_dinh',
        typeLabel_vi: 'Nghị định',
        typeLabel_en: 'Decree',
        typeLabel_zh: '法令',
        field: 'atld',
        issuedDate: '2016-05-18',
        effectiveDate: '2016-07-01',
        expiryDate: null,
        content_vi: 'Quy định chi tiết về đào tạo, cấp chứng chỉ an toàn lao động',
        content_en: 'Detailed regulations on occupational safety training and certification',
        content_zh: '关于职业安全培训和认证的详细规定',
        impactLevel: 'high',
        affectedCategories: ['CAT004', 'CAT011', 'CAT015'],
        actionItems: [],
        complianceStatus: 'partial',
        lastReviewDate: '2025-01-10',
        nextReviewDate: '2025-07-10',
        createdAt: '2025-01-01',
        updatedAt: '2025-01-20',
      },
      {
        id: 'LEG003',
        name_vi: 'Nghị định 136/2020/NĐ-CP về phòng cháy chữa cháy',
        name_en: 'Decree 136/2020/ND-CP on Fire Prevention',
        name_zh: '2020年第136号法令关于防火',
        number: '136/2020/NĐ-CP',
        type: 'nghi_dinh',
        typeLabel_vi: 'Nghị định',
        typeLabel_en: 'Decree',
        typeLabel_zh: '法令',
        field: 'pccc',
        issuedDate: '2020-10-29',
        effectiveDate: '2021-01-01',
        expiryDate: null,
        content_vi: 'Quy định về phòng cháy chữa cháy, kiểm tra định kỳ thiết bị PCCC',
        content_en: 'Regulations on fire prevention and periodic inspection of fire equipment',
        content_zh: '关于防火和消防设备定期检查的规定',
        impactLevel: 'critical',
        affectedCategories: ['CAT030', 'CAT031', 'CAT032'],
        actionItems: [],
        complianceStatus: 'non_compliant',
        lastReviewDate: '2025-01-05',
        nextReviewDate: '2025-07-05',
        createdAt: '2025-01-01',
        updatedAt: '2025-01-20',
      },
      {
        id: 'LEG004',
        name_vi: 'Nghị định 113/2017/NĐ-CP về an toàn hóa chất',
        name_en: 'Decree 113/2017/ND-CP on Chemical Safety',
        name_zh: '2017年第113号法令关于化学品安全',
        number: '113/2017/NĐ-CP',
        type: 'nghi_dinh',
        typeLabel_vi: 'Nghị định',
        typeLabel_en: 'Decree',
        typeLabel_zh: '法令',
        field: 'hoa_chat',
        issuedDate: '2017-10-12',
        effectiveDate: '2018-01-01',
        expiryDate: null,
        content_vi: 'Quy định về khai báo, lưu trữ, vận chuyển hóa chất nguy hiểm',
        content_en: 'Regulations on declaration, storage, and transportation of hazardous chemicals',
        content_zh: '关于危险化学品的申报、储存和运输的规定',
        impactLevel: 'high',
        affectedCategories: ['CAT003', 'CAT012', 'CAT023'],
        actionItems: [],
        complianceStatus: 'partial',
        lastReviewDate: '2025-01-12',
        nextReviewDate: '2025-07-12',
        createdAt: '2025-01-01',
        updatedAt: '2025-01-20',
      },
    ];

    sampleDocs.forEach(doc => {
      this.documents.set(doc.id, doc);
    });
  }

  /**
   * Get all legal documents
   */
  getAllDocuments(): LegalDocument[] {
    return Array.from(this.documents.values());
  }

  /**
   * Get documents by field
   */
  getDocumentsByField(field: LegalField): LegalDocument[] {
    return this.getAllDocuments().filter(doc => doc.field === field);
  }

  /**
   * Get documents by type
   */
  getDocumentsByType(type: LegalDocumentType): LegalDocument[] {
    return this.getAllDocuments().filter(doc => doc.type === type);
  }

  /**
   * Get compliance matrix
   */
  getComplianceMatrix(): ComplianceMatrix[] {
    const fields: LegalField[] = ['atld', 'pccc', 'hoa_chat', 'moi_truong', 'suc_khoe'];
    
    return fields.map(field => {
      const docs = this.getDocumentsByField(field);
      const compliant = docs.filter(d => d.complianceStatus === 'compliant').length;
      const partial = docs.filter(d => d.complianceStatus === 'partial').length;
      const nonCompliant = docs.filter(d => d.complianceStatus === 'non_compliant').length;
      const percentage = docs.length > 0 ? (compliant / docs.length) * 100 : 0;

      let status: 'green' | 'yellow' | 'red' = 'green';
      if (percentage < 50) status = 'red';
      else if (percentage < 80) status = 'yellow';

      return {
        field,
        totalDocuments: docs.length,
        compliantCount: compliant,
        partialCount: partial,
        nonCompliantCount: nonCompliant,
        compliancePercentage: percentage,
        status,
      };
    });
  }

  /**
   * AI analyze legal impact (simulated)
   */
  async analyzeImpact(docId: string): Promise<ActionItem[]> {
    const doc = this.documents.get(docId);
    if (!doc) return [];

    // Simulate AI analysis - in production, this would call OpenRouter API
    const actionItems: ActionItem[] = [];

    if (doc.impactLevel === 'critical') {
      actionItems.push({
        id: `ACTION${Date.now()}`,
        title_vi: `Triển khai ngay: ${doc.name_vi}`,
        title_en: `Implement immediately: ${doc.name_en}`,
        description_vi: `Cần triển khai các yêu cầu của ${doc.name_vi} trong vòng 30 ngày`,
        description_en: `Must implement requirements of ${doc.name_en} within 30 days`,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'pending',
        responsible: 'HSE Manager',
        priority: 'critical',
        relatedLaw: docId,
      });
    }

    if (doc.affectedCategories.length > 0) {
      actionItems.push({
        id: `ACTION${Date.now() + 1}`,
        title_vi: 'Kiểm tra tuân thủ các hạng mục liên quan',
        title_en: 'Check compliance of related categories',
        description_vi: `Kiểm tra tuân thủ ${doc.affectedCategories.length} hạng mục HSE liên quan`,
        description_en: `Check compliance of ${doc.affectedCategories.length} related HSE categories`,
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'pending',
        responsible: 'HSE Officer',
        priority: 'high',
        relatedLaw: docId,
      });
    }

    // Save action items
    actionItems.forEach(item => {
      this.actionItems.set(item.id, item);
    });

    // Update document action items
    const updated = this.documents.get(docId);
    if (updated) {
      updated.actionItems = actionItems;
      this.documents.set(docId, updated);
    }

    return actionItems;
  }

  /**
   * Get documents needing review
   */
  getDocumentsNeedingReview(): LegalDocument[] {
    const today = new Date();
    return this.getAllDocuments().filter(doc => {
      const nextReview = new Date(doc.nextReviewDate);
      return nextReview <= today;
    });
  }

  /**
   * Get documents with expiry warnings
   */
  getExpiryWarnings(): LegalDocument[] {
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    return this.getAllDocuments().filter(doc => {
      if (!doc.expiryDate) return false;
      const expiryDate = new Date(doc.expiryDate);
      return expiryDate >= today && expiryDate <= thirtyDaysFromNow;
    });
  }

  /**
   * Create legal document
   */
  createDocument(data: Omit<LegalDocument, 'id' | 'createdAt' | 'updatedAt'>): LegalDocument {
    const id = `LEG${String(this.documents.size + 1).padStart(3, '0')}`;
    const now = new Date().toISOString();

    const doc: LegalDocument = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };

    this.documents.set(id, doc);
    return doc;
  }

  /**
   * Update document
   */
  updateDocument(id: string, data: Partial<LegalDocument>): LegalDocument | null {
    const doc = this.documents.get(id);
    if (!doc) return null;

    const updated: LegalDocument = {
      ...doc,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    this.documents.set(id, updated);
    return updated;
  }

  /**
   * Delete document
   */
  deleteDocument(id: string): boolean {
    return this.documents.delete(id);
  }

  /**
   * Start auto-update check (weekly)
   */
  startAutoUpdateCheck() {
    // Check every 7 days
    this.updateCheckInterval = setInterval(() => {
      this.checkForUpdates();
    }, 7 * 24 * 60 * 60 * 1000);

    console.log('Legal compliance auto-update check started');
  }

  /**
   * Stop auto-update check
   */
  stopAutoUpdateCheck() {
    if (this.updateCheckInterval) {
      clearInterval(this.updateCheckInterval);
      this.updateCheckInterval = null;
      console.log('Legal compliance auto-update check stopped');
    }
  }

  /**
   * Check for updates (simulated)
   */
  private async checkForUpdates() {
    // In production, this would call an API to check for new regulations
    console.log('Checking for legal document updates...');
    // Simulate finding new documents
  }

  /**
   * Export compliance report
   */
  exportComplianceReport(): string {
    const matrix = this.getComplianceMatrix();
    const docs = this.getAllDocuments();

    let report = '# HSE Legal Compliance Report\n\n';
    report += `Generated: ${new Date().toLocaleString()}\n\n`;

    report += '## Compliance Matrix\n\n';
    report += '| Field | Total | Compliant | Partial | Non-Compliant | % |\n';
    report += '|-------|-------|-----------|---------|---------------|----|\n';

    matrix.forEach(m => {
      report += `| ${m.field} | ${m.totalDocuments} | ${m.compliantCount} | ${m.partialCount} | ${m.nonCompliantCount} | ${m.compliancePercentage.toFixed(1)}% |\n`;
    });

    report += '\n## Documents\n\n';
    docs.forEach(doc => {
      report += `### ${doc.name_vi}\n`;
      report += `- **Number**: ${doc.number}\n`;
      report += `- **Type**: ${doc.typeLabel_vi}\n`;
      report += `- **Field**: ${doc.field}\n`;
      report += `- **Status**: ${doc.complianceStatus}\n`;
      report += `- **Impact Level**: ${doc.impactLevel}\n\n`;
    });

    return report;
  }

  /**
   * Get action items
   */
  getActionItems(status?: string): ActionItem[] {
    const items = Array.from(this.actionItems.values());
    if (status) {
      return items.filter(item => item.status === status);
    }
    return items;
  }

  /**
   * Update action item status
   */
  updateActionItemStatus(id: string, status: string): ActionItem | null {
    const item = this.actionItems.get(id);
    if (!item) return null;

    item.status = status as any;
    this.actionItems.set(id, item);
    return item;
  }
}

/**
 * Singleton instance
 */
let complianceService: SmartLegalComplianceService | null = null;

export function getSmartLegalComplianceService(): SmartLegalComplianceService {
  if (!complianceService) {
    complianceService = new SmartLegalComplianceService();
  }
  return complianceService;
}
