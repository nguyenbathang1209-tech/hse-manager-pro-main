/**
 * Risk Management Module
 * Dynamic Risk Register with configurable risk matrices
 * Core module for HSE Management System
 */

export type RiskSeverity = 'minor' | 'serious' | 'critical' | 'fatal';
export type RiskLikelihood = 'rare' | 'unlikely' | 'possible' | 'likely' | 'almost_certain';
export type RiskStatus = 'identified' | 'assessed' | 'controlled' | 'monitored' | 'closed';

export interface RiskLevel {
  score: number;
  label_vi: string;
  label_en: string;
  color: string;
  action_required: boolean;
}

export interface RiskMatrixConfig {
  id: string;
  org_id: string;
  name: string;
  likelihood_levels: Record<RiskLikelihood, { score: number; label_vi: string; label_en: string }>;
  severity_levels: Record<RiskSeverity, { score: number; label_vi: string; label_en: string }>;
  risk_levels: RiskLevel[];
  is_default: boolean;
  created_at: string;
}

export interface Risk {
  id: string;
  org_id: string;
  code: string;
  title: string;
  description: string;
  
  // Location & Process
  location_id: string;
  location_name: string;
  activity_process: string;
  hazard: string;
  
  // Initial Risk Assessment
  likelihood: RiskLikelihood;
  likelihood_score: number;
  severity: RiskSeverity;
  severity_score: number;
  initial_risk_score: number;
  initial_risk_level: string;
  
  // Control Measures
  control_measures: string;
  control_type: 'elimination' | 'substitution' | 'engineering' | 'administrative' | 'ppe';
  
  // Residual Risk Assessment
  residual_likelihood: RiskLikelihood;
  residual_likelihood_score: number;
  residual_severity: RiskSeverity;
  residual_severity_score: number;
  residual_risk_score: number;
  residual_risk_level: string;
  
  // Status & Tracking
  status: RiskStatus;
  owner_id: string;
  owner_name: string;
  responsible_id: string;
  responsible_name: string;
  
  // Dates
  identified_date: string;
  review_date: string;
  next_review_date: string;
  closed_date?: string;
  
  // Relationships
  related_incidents: string[]; // incident IDs
  related_actions: string[]; // action IDs
  
  // Audit Trail
  created_by: string;
  created_at: string;
  updated_by: string;
  updated_at: string;
}

export interface RiskRegisterStats {
  total_risks: number;
  by_status: Record<RiskStatus, number>;
  by_risk_level: Record<string, number>;
  high_risks: number;
  critical_risks: number;
  controlled_percentage: number;
  average_residual_score: number;
}

/**
 * Risk Management Service
 */
export class RiskManagementService {
  private risks: Map<string, Risk> = new Map();
  private riskMatrices: Map<string, RiskMatrixConfig> = new Map();
  private defaultMatrix: RiskMatrixConfig | null = null;

  constructor() {
    this.initializeDefaultMatrix();
    this.initializeSampleRisks();
  }

  /**
   * Initialize default risk matrix (5x5)
   */
  private initializeDefaultMatrix() {
    const defaultMatrix: RiskMatrixConfig = {
      id: 'matrix_default_001',
      org_id: 'org_default',
      name: 'Standard 5x5 Risk Matrix',
      likelihood_levels: {
        rare: { score: 1, label_vi: 'Hiếm', label_en: 'Rare' },
        unlikely: { score: 2, label_vi: 'Không chắc', label_en: 'Unlikely' },
        possible: { score: 3, label_vi: 'Có thể', label_en: 'Possible' },
        likely: { score: 4, label_vi: 'Có khả năng', label_en: 'Likely' },
        almost_certain: { score: 5, label_vi: 'Gần chắc chắn', label_en: 'Almost Certain' },
      },
      severity_levels: {
        minor: { score: 1, label_vi: 'Nhẹ', label_en: 'Minor' },
        serious: { score: 2, label_vi: 'Nghiêm trọng', label_en: 'Serious' },
        critical: { score: 3, label_vi: 'Tới hạn', label_en: 'Critical' },
        fatal: { score: 4, label_vi: 'Chết người', label_en: 'Fatal' },
      },
      risk_levels: [
        { score: 1, label_vi: 'Rất Thấp', label_en: 'Very Low', color: '#4CAF50', action_required: false },
        { score: 2, label_vi: 'Thấp', label_en: 'Low', color: '#8BC34A', action_required: false },
        { score: 3, label_vi: 'Trung Bình', label_en: 'Medium', color: '#FFC107', action_required: true },
        { score: 4, label_vi: 'Cao', label_en: 'High', color: '#FF9800', action_required: true },
        { score: 5, label_vi: 'Rất Cao', label_en: 'Very High', color: '#F44336', action_required: true },
      ],
      is_default: true,
      created_at: new Date().toISOString(),
    };

    this.riskMatrices.set(defaultMatrix.id, defaultMatrix);
    this.defaultMatrix = defaultMatrix;
  }

  /**
   * Initialize sample risks
   */
  private initializeSampleRisks() {
    const sampleRisks: Risk[] = [
      {
        id: 'risk_001',
        org_id: 'org_default',
        code: 'RISK-2025-001',
        title: 'Rủi ro từ máy móc không bảo vệ',
        description: 'Các bộ phận quay của máy không có bảo vệ an toàn',
        location_id: 'loc_workshop_01',
        location_name: 'Xưởng sản xuất A',
        activity_process: 'Vận hành máy CNC',
        hazard: 'Chấn thương do máy móc',
        likelihood: 'likely',
        likelihood_score: 4,
        severity: 'critical',
        severity_score: 3,
        initial_risk_score: 12,
        initial_risk_level: 'High',
        control_measures: 'Lắp đặt bảo vệ an toàn, đào tạo nhân viên',
        control_type: 'engineering',
        residual_likelihood: 'unlikely',
        residual_likelihood_score: 2,
        residual_severity: 'serious',
        residual_severity_score: 2,
        residual_risk_score: 4,
        residual_risk_level: 'Medium',
        status: 'controlled',
        owner_id: 'user_001',
        owner_name: 'Nguyễn Văn A',
        responsible_id: 'user_002',
        responsible_name: 'Trần Thị B',
        identified_date: '2025-01-15',
        review_date: '2025-03-15',
        next_review_date: '2025-06-15',
        related_incidents: [],
        related_actions: ['action_001'],
        created_by: 'user_001',
        created_at: '2025-01-15T10:00:00Z',
        updated_by: 'user_001',
        updated_at: '2025-03-20T14:30:00Z',
      },
      {
        id: 'risk_002',
        org_id: 'org_default',
        code: 'RISK-2025-002',
        title: 'Rủi ro hóa chất nguy hiểm',
        description: 'Tiếp xúc với hóa chất độc hại trong kho lưu trữ',
        location_id: 'loc_warehouse_01',
        location_name: 'Kho hóa chất',
        activity_process: 'Lưu trữ và xử lý hóa chất',
        hazard: 'Tiếp xúc hóa chất độc hại',
        likelihood: 'possible',
        likelihood_score: 3,
        severity: 'fatal',
        severity_score: 4,
        initial_risk_score: 12,
        initial_risk_level: 'High',
        control_measures: 'Sử dụng PPE, thông gió, huấn luyện an toàn',
        control_type: 'ppe',
        residual_likelihood: 'unlikely',
        residual_likelihood_score: 2,
        residual_severity: 'serious',
        residual_severity_score: 2,
        residual_risk_score: 4,
        residual_risk_level: 'Medium',
        status: 'monitored',
        owner_id: 'user_003',
        owner_name: 'Lê Văn C',
        responsible_id: 'user_004',
        responsible_name: 'Phạm Thị D',
        identified_date: '2025-02-01',
        review_date: '2025-03-01',
        next_review_date: '2025-05-01',
        related_incidents: ['incident_001'],
        related_actions: ['action_002', 'action_003'],
        created_by: 'user_003',
        created_at: '2025-02-01T09:00:00Z',
        updated_by: 'user_003',
        updated_at: '2025-03-22T11:15:00Z',
      },
      {
        id: 'risk_003',
        org_id: 'org_default',
        code: 'RISK-2025-003',
        title: 'Rủi ro từ độ cao',
        description: 'Làm việc trên cao mà không có dây an toàn',
        location_id: 'loc_office_01',
        location_name: 'Tòa nhà văn phòng',
        activity_process: 'Bảo trì mái nhà',
        hazard: 'Rơi từ độ cao',
        likelihood: 'rare',
        likelihood_score: 1,
        severity: 'fatal',
        severity_score: 4,
        initial_risk_score: 4,
        initial_risk_level: 'Medium',
        control_measures: 'Dây an toàn, giàn giáo, đào tạo',
        control_type: 'engineering',
        residual_likelihood: 'rare',
        residual_likelihood_score: 1,
        residual_severity: 'fatal',
        residual_severity_score: 4,
        residual_risk_score: 4,
        residual_risk_level: 'Medium',
        status: 'controlled',
        owner_id: 'user_005',
        owner_name: 'Hoàng Văn E',
        responsible_id: 'user_006',
        responsible_name: 'Đỗ Thị F',
        identified_date: '2025-01-20',
        review_date: '2025-03-20',
        next_review_date: '2025-06-20',
        related_incidents: [],
        related_actions: [],
        created_by: 'user_005',
        created_at: '2025-01-20T08:00:00Z',
        updated_by: 'user_005',
        updated_at: '2025-03-20T10:00:00Z',
      },
    ];

    sampleRisks.forEach(risk => {
      this.risks.set(risk.id, risk);
    });
  }

  /**
   * Create new risk
   */
  createRisk(riskData: Omit<Risk, 'id' | 'created_at' | 'updated_at' | 'created_by' | 'updated_by'>): Risk {
    const matrix = this.defaultMatrix!;
    
    // Calculate initial risk score
    const initialScore = riskData.likelihood_score * riskData.severity_score;
    const residualScore = riskData.residual_likelihood_score * riskData.residual_severity_score;

    const risk: Risk = {
      ...riskData,
      id: `risk_${Date.now()}`,
      initial_risk_score: initialScore,
      initial_risk_level: this.getRiskLevel(initialScore, matrix),
      residual_risk_score: residualScore,
      residual_risk_level: this.getRiskLevel(residualScore, matrix),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: 'SYSTEM',
      updated_by: 'SYSTEM',
    };

    this.risks.set(risk.id, risk);
    return risk;
  }

  /**
   * Update risk
   */
  updateRisk(id: string, updates: Partial<Risk>): Risk | null {
    const risk = this.risks.get(id);
    if (!risk) return null;

    const matrix = this.defaultMatrix!;
    const updated: Risk = {
      ...risk,
      ...updates,
      updated_at: new Date().toISOString(),
      updated_by: updates.updated_by || 'SYSTEM',
    };

    // Recalculate scores if likelihood/severity changed
    if (updates.likelihood_score || updates.severity_score) {
      updated.initial_risk_score = (updates.likelihood_score || risk.likelihood_score) * 
                                   (updates.severity_score || risk.severity_score);
      updated.initial_risk_level = this.getRiskLevel(updated.initial_risk_score, matrix);
    }

    if (updates.residual_likelihood_score || updates.residual_severity_score) {
      updated.residual_risk_score = (updates.residual_likelihood_score || risk.residual_likelihood_score) * 
                                    (updates.residual_severity_score || risk.residual_severity_score);
      updated.residual_risk_level = this.getRiskLevel(updated.residual_risk_score, matrix);
    }

    this.risks.set(id, updated);
    return updated;
  }

  /**
   * Get risk by ID
   */
  getRisk(id: string): Risk | null {
    return this.risks.get(id) || null;
  }

  /**
   * Get all risks
   */
  getAllRisks(): Risk[] {
    const result: Risk[] = [];
    this.risks.forEach(risk => result.push(risk));
    return result;
  }

  /**
   * Get risks by status
   */
  getRisksByStatus(status: RiskStatus): Risk[] {
    const result: Risk[] = [];
    this.risks.forEach(risk => {
      if (risk.status === status) result.push(risk);
    });
    return result;
  }

  /**
   * Get high risks (require action)
   */
  getHighRisks(): Risk[] {
    const result: Risk[] = [];
    this.risks.forEach(risk => {
      if (risk.residual_risk_score >= 9) result.push(risk);
    });
    return result;
  }

  /**
   * Get risks by location
   */
  getRisksByLocation(location_id: string): Risk[] {
    const result: Risk[] = [];
    this.risks.forEach(risk => {
      if (risk.location_id === location_id) result.push(risk);
    });
    return result;
  }

  /**
   * Get risk level label
   */
  private getRiskLevel(score: number, matrix: RiskMatrixConfig): string {
    const level = matrix.risk_levels.find(l => l.score === Math.ceil(score / 5));
    return level?.label_en || 'Unknown';
  }

  /**
   * Get statistics
   */
  getStatistics(): RiskRegisterStats {
    const risks = this.getAllRisks();
    const stats: RiskRegisterStats = {
      total_risks: risks.length,
      by_status: {
        identified: 0,
        assessed: 0,
        controlled: 0,
        monitored: 0,
        closed: 0,
      },
      by_risk_level: {},
      high_risks: 0,
      critical_risks: 0,
      controlled_percentage: 0,
      average_residual_score: 0,
    };

    let totalScore = 0;

    risks.forEach(risk => {
      stats.by_status[risk.status]++;
      
      if (risk.residual_risk_score >= 12) stats.critical_risks++;
      if (risk.residual_risk_score >= 9) stats.high_risks++;
      
      totalScore += risk.residual_risk_score;
      
      const level = risk.residual_risk_level;
      stats.by_risk_level[level] = (stats.by_risk_level[level] || 0) + 1;
    });

    stats.controlled_percentage = risks.length > 0 
      ? Math.round((stats.by_status.controlled / risks.length) * 100)
      : 0;
    
    stats.average_residual_score = risks.length > 0 ? totalScore / risks.length : 0;

    return stats;
  }

  /**
   * Delete risk
   */
  deleteRisk(id: string): boolean {
    return this.risks.delete(id);
  }

  /**
   * Get default risk matrix
   */
  getDefaultMatrix(): RiskMatrixConfig | null {
    return this.defaultMatrix;
  }

  /**
   * Create custom risk matrix
   */
  createCustomMatrix(config: Omit<RiskMatrixConfig, 'id' | 'created_at'>): RiskMatrixConfig {
    const matrix: RiskMatrixConfig = {
      ...config,
      id: `matrix_${Date.now()}`,
      created_at: new Date().toISOString(),
    };

    this.riskMatrices.set(matrix.id, matrix);
    return matrix;
  }
}

/**
 * Singleton instance
 */
let riskService: RiskManagementService | null = null;

export function getRiskManagementService(): RiskManagementService {
  if (!riskService) {
    riskService = new RiskManagementService();
  }
  return riskService;
}
