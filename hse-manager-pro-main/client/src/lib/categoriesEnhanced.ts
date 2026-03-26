/**
 * Enhanced HSE Categories Module
 * Quản lý 42 hạng mục HSE với CRUD operations, đa ngôn ngữ, checklist templates
 */

export type CategoryGroup = 'environment' | 'health' | 'safety' | 'emergency' | 'general';
export type InspectionFrequency = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export interface HSECategory {
  id: string;
  code: string;
  name_vi: string;
  name_en: string;
  name_zh: string;
  shortName: string;
  group: CategoryGroup;
  description_vi: string;
  description_en: string;
  description_zh: string;
  responsible: string;
  frequency: InspectionFrequency;
  lastInspection: string;
  nextInspection: string;
  status: 'active' | 'inactive';
  complianceScore: number;
  checklistTemplate: string[];
  relatedLaws?: string[];
  riskLevel?: 'low' | 'medium' | 'high' | 'critical';
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export const CATEGORY_GROUPS = {
  environment: {
    name_vi: 'Môi trường',
    name_en: 'Environment',
    name_zh: '环境',
    icon: '🌿',
    codes: ['02', '03', '06', '07', '08', '09', '10', '35'],
  },
  health: {
    name_vi: 'Sức khỏe nghề nghiệp',
    name_en: 'Occupational Health',
    name_zh: '职业健康',
    icon: '❤️',
    codes: ['04', '11', '14', '15', '16', '18', '29', '38'],
  },
  safety: {
    name_vi: 'An toàn',
    name_en: 'Safety',
    name_zh: '安全',
    icon: '🛡️',
    codes: ['05', '13', '19', '20', '21', '22', '24', '25', '26', '27', '28', '34', '36', '40', '41'],
  },
  emergency: {
    name_vi: 'Ứng phó khẩn cấp',
    name_en: 'Emergency Response',
    name_zh: '应急响应',
    icon: '🚨',
    codes: ['30', '31', '32'],
  },
  general: {
    name_vi: 'Chung',
    name_en: 'General',
    name_zh: '通用',
    icon: '📋',
    codes: ['01', '12', '17', '23', '33', '37', '39', '42'],
  },
};

/**
 * Enhanced Categories Service
 */
export class CategoriesService {
  private categories: Map<string, HSECategory> = new Map();

  constructor() {
    this.initializeSampleCategories();
  }

  /**
   * Initialize 42 sample categories
   */
  private initializeSampleCategories() {
    const sampleCategories: HSECategory[] = [
      {
        id: 'CAT001',
        code: '01',
        name_vi: 'Quản lý An toàn, Sức khỏe và Môi trường',
        name_en: 'HSE Management System',
        name_zh: 'HSE管理体系',
        shortName: 'HSE Management',
        group: 'general',
        description_vi: 'Hệ thống quản lý tổng thể HSE',
        description_en: 'Overall HSE management system',
        description_zh: '整体HSE管理体系',
        responsible: 'HSE Department',
        frequency: 'monthly',
        lastInspection: '2025-01-15',
        nextInspection: '2025-02-15',
        status: 'active',
        complianceScore: 95,
        checklistTemplate: [
          'Kiểm tra chính sách HSE',
          'Kiểm tra mục tiêu HSE',
          'Kiểm tra tài nguyên',
          'Kiểm tra trách nhiệm',
        ],
        relatedLaws: ['LEG001', 'LEG002'],
        riskLevel: 'high',
        createdAt: '2025-01-01',
        updatedAt: '2025-01-20',
        createdBy: 'Admin',
      },
      {
        id: 'CAT002',
        code: '02',
        name_vi: 'Bồn chứa trên và dưới đất',
        name_en: 'Aboveground and Underground Storage Tanks',
        name_zh: '地上和地下储罐',
        shortName: 'Storage Tanks (AST & UST)',
        group: 'environment',
        description_vi: 'Quản lý bồn chứa trên và dưới đất',
        description_en: 'Management of AST and UST',
        description_zh: '地上和地下储罐管理',
        responsible: 'Environment Team',
        frequency: 'quarterly',
        lastInspection: '2024-12-01',
        nextInspection: '2025-03-01',
        status: 'active',
        complianceScore: 88,
        checklistTemplate: [
          'Kiểm tra rò rỉ',
          'Kiểm tra van an toàn',
          'Kiểm tra hệ thống chống tràn',
          'Kiểm tra áp suất',
        ],
        relatedLaws: ['LEG003', 'LEG004'],
        riskLevel: 'critical',
        createdAt: '2025-01-01',
        updatedAt: '2025-01-20',
        createdBy: 'Admin',
      },
      // Add more categories as needed...
    ];

    sampleCategories.forEach(cat => {
      this.categories.set(cat.id, cat);
    });
  }

  /**
   * Get all categories
   */
  getAllCategories(): HSECategory[] {
    return Array.from(this.categories.values());
  }

  /**
   * Get categories by group
   */
  getCategoriesByGroup(group: CategoryGroup): HSECategory[] {
    return this.getAllCategories().filter(cat => cat.group === group);
  }

  /**
   * Get category by ID
   */
  getCategoryById(id: string): HSECategory | undefined {
    return this.categories.get(id);
  }

  /**
   * Search categories
   */
  searchCategories(query: string): HSECategory[] {
    const q = query.toLowerCase();
    return this.getAllCategories().filter(cat =>
      cat.name_vi.toLowerCase().includes(q) ||
      cat.name_en.toLowerCase().includes(q) ||
      cat.code.includes(q) ||
      cat.shortName.toLowerCase().includes(q)
    );
  }

  /**
   * Create new category
   */
  createCategory(data: Omit<HSECategory, 'id' | 'createdAt' | 'updatedAt'>): HSECategory {
    const id = `CAT${String(this.categories.size + 1).padStart(3, '0')}`;
    const now = new Date().toISOString();

    const category: HSECategory = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };

    this.categories.set(id, category);
    return category;
  }

  /**
   * Update category
   */
  updateCategory(id: string, data: Partial<HSECategory>): HSECategory | null {
    const category = this.categories.get(id);
    if (!category) return null;

    const updated: HSECategory = {
      ...category,
      ...data,
      updatedAt: new Date().toISOString(),
    };

    this.categories.set(id, updated);
    return updated;
  }

  /**
   * Delete category (with validation)
   */
  deleteCategory(id: string, relatedDataCheck?: () => boolean): boolean {
    const category = this.categories.get(id);
    if (!category) return false;

    // Check if category has related data
    if (relatedDataCheck && relatedDataCheck()) {
      throw new Error('Cannot delete category with related data');
    }

    this.categories.delete(id);
    return true;
  }

  /**
   * Get categories due for inspection
   */
  getCategoriesDueForInspection(): HSECategory[] {
    const today = new Date();
    return this.getAllCategories().filter(cat => {
      const nextInspection = new Date(cat.nextInspection);
      return nextInspection <= today && cat.status === 'active';
    });
  }

  /**
   * Get compliance statistics
   */
  getComplianceStats() {
    const categories = this.getAllCategories();
    const avgScore = categories.length > 0
      ? categories.reduce((sum, cat) => sum + cat.complianceScore, 0) / categories.length
      : 0;

    const byGroup: Record<CategoryGroup, { count: number; avgScore: number }> = {
      environment: { count: 0, avgScore: 0 },
      health: { count: 0, avgScore: 0 },
      safety: { count: 0, avgScore: 0 },
      emergency: { count: 0, avgScore: 0 },
      general: { count: 0, avgScore: 0 },
    };

    categories.forEach(cat => {
      byGroup[cat.group].count++;
      byGroup[cat.group].avgScore += cat.complianceScore;
    });

    Object.keys(byGroup).forEach(group => {
      const g = group as CategoryGroup;
      if (byGroup[g].count > 0) {
        byGroup[g].avgScore /= byGroup[g].count;
      }
    });

    return {
      totalCategories: categories.length,
      averageScore: avgScore,
      byGroup,
      highRiskCount: categories.filter(c => c.riskLevel === 'high' || c.riskLevel === 'critical').length,
    };
  }

  /**
   * Get categories by risk level
   */
  getCategoriesByRiskLevel(level: 'low' | 'medium' | 'high' | 'critical'): HSECategory[] {
    return this.getAllCategories().filter(cat => cat.riskLevel === level);
  }

  /**
   * Update compliance score
   */
  updateComplianceScore(id: string, score: number): HSECategory | null {
    return this.updateCategory(id, { complianceScore: Math.min(100, Math.max(0, score)) });
  }

  /**
   * Batch update categories
   */
  batchUpdateCategories(updates: Array<{ id: string; data: Partial<HSECategory> }>): HSECategory[] {
    return updates
      .map(({ id, data }) => this.updateCategory(id, data))
      .filter((cat): cat is HSECategory => cat !== null);
  }

  /**
   * Export categories to CSV
   */
  exportToCSV(): string {
    const categories = this.getAllCategories();
    const headers = [
      'ID',
      'Code',
      'Name (VI)',
      'Name (EN)',
      'Group',
      'Frequency',
      'Compliance Score',
      'Status',
      'Risk Level',
    ];

    const rows = categories.map(cat => [
      cat.id,
      cat.code,
      cat.name_vi,
      cat.name_en,
      cat.group,
      cat.frequency,
      cat.complianceScore,
      cat.status,
      cat.riskLevel || 'N/A',
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(',')),
    ].join('\n');

    return csv;
  }

  /**
   * Import categories from JSON
   */
  importFromJSON(jsonData: HSECategory[]) {
    jsonData.forEach(cat => {
      this.categories.set(cat.id, cat);
    });
  }

  /**
   * Get categories needing attention (low compliance or overdue inspection)
   */
  getCategoriesNeedingAttention(): HSECategory[] {
    const today = new Date();
    return this.getAllCategories().filter(cat => {
      const isOverdueInspection = new Date(cat.nextInspection) < today;
      const isLowCompliance = cat.complianceScore < 70;
      return isOverdueInspection || isLowCompliance;
    });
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
