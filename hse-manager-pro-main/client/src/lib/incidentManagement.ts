/**
 * Incident Management Module
 * Full lifecycle incident management with root cause analysis
 */

export type IncidentType = 'near_miss' | 'unsafe_act' | 'unsafe_condition' | 'incident' | 'accident';
export type IncidentSeverity = 'minor' | 'serious' | 'critical' | 'fatal';
export type IncidentStatus = 'reported' | 'investigating' | 'action_required' | 'closed';
export type RCAMethod = '5_why' | '8d' | 'fishbone' | 'other';

export interface AffectedPerson {
  name: string;
  role: string;
  injury_type?: string;
  severity?: string;
}

export interface Witness {
  name: string;
  contact?: string;
  statement?: string;
}

export interface RootCauseAnalysis {
  id: string;
  incident_id: string;
  method: RCAMethod;
  analysis_data: Record<string, any>;
  root_causes: string[];
  completed_date: string;
  completed_by: string;
  created_at: string;
}

export interface Incident {
  id: string;
  org_id: string;
  code: string;
  
  // Classification
  type: IncidentType;
  severity: IncidentSeverity;
  title: string;
  description: string;
  
  // Location & Time
  location_id: string;
  location_name: string;
  time_occurred: string;
  
  // People Involved
  reported_by_id: string;
  reported_by_name: string;
  affected_persons: AffectedPerson[];
  witnesses: Witness[];
  
  // Risk Link
  related_risk_id?: string;
  related_risk_code?: string;
  
  // Status & Workflow
  status: IncidentStatus;
  workflow_id: string;
  
  // Investigation
  investigation_completed_date?: string;
  investigator_id?: string;
  investigator_name?: string;
  root_cause_analysis?: RootCauseAnalysis;
  
  // Dates
  reported_date: string;
  closed_date?: string;
  
  // Relationships
  related_actions: string[]; // action IDs
  
  // Audit Trail
  created_by: string;
  created_at: string;
  updated_by: string;
  updated_at: string;
}

export interface IncidentStats {
  total_incidents: number;
  by_type: Record<IncidentType, number>;
  by_severity: Record<IncidentSeverity, number>;
  by_status: Record<IncidentStatus, number>;
  open_incidents: number;
  critical_incidents: number;
  trend_this_month: number;
  trend_last_month: number;
}

/**
 * Incident Management Service
 */
export class IncidentManagementService {
  private incidents: Map<string, Incident> = new Map();
  private rcaAnalyses: Map<string, RootCauseAnalysis> = new Map();

  constructor() {
    this.initializeSampleIncidents();
  }

  /**
   * Initialize sample incidents
   */
  private initializeSampleIncidents() {
    const sampleIncidents: Incident[] = [
      {
        id: 'incident_001',
        org_id: 'org_default',
        code: 'INC-2025-001',
        type: 'near_miss',
        severity: 'minor',
        title: 'Gần như bị chấn thương từ máy CNC',
        description: 'Nhân viên gần như bị máy CNC cắt tay khi lấy sản phẩm',
        location_id: 'loc_workshop_01',
        location_name: 'Xưởng sản xuất A',
        time_occurred: '2025-03-20T14:30:00Z',
        reported_by_id: 'user_007',
        reported_by_name: 'Nguyễn Văn G',
        affected_persons: [
          {
            name: 'Trần Văn H',
            role: 'Operator',
            injury_type: 'None',
            severity: 'None',
          },
        ],
        witnesses: [
          {
            name: 'Lê Thị I',
            contact: '0123456789',
            statement: 'Tôi thấy anh H gần như bị máy cắt',
          },
        ],
        related_risk_id: 'risk_001',
        related_risk_code: 'RISK-2025-001',
        status: 'closed',
        workflow_id: 'wf_incident_001',
        investigation_completed_date: '2025-03-21',
        investigator_id: 'user_002',
        investigator_name: 'Trần Thị B',
        reported_date: '2025-03-20T15:00:00Z',
        closed_date: '2025-03-22',
        related_actions: ['action_004'],
        created_by: 'user_007',
        created_at: '2025-03-20T15:00:00Z',
        updated_by: 'user_002',
        updated_at: '2025-03-22T10:00:00Z',
      },
      {
        id: 'incident_002',
        org_id: 'org_default',
        code: 'INC-2025-002',
        type: 'incident',
        severity: 'serious',
        title: 'Chấn thương tay do hóa chất',
        description: 'Nhân viên bị chấn thương tay do tiếp xúc với hóa chất trong kho',
        location_id: 'loc_warehouse_01',
        location_name: 'Kho hóa chất',
        time_occurred: '2025-03-18T10:15:00Z',
        reported_by_id: 'user_008',
        reported_by_name: 'Phạm Văn J',
        affected_persons: [
          {
            name: 'Hoàng Thị K',
            role: 'Warehouse Staff',
            injury_type: 'Chemical Burn',
            severity: 'Serious',
          },
        ],
        witnesses: [
          {
            name: 'Đỗ Văn L',
            contact: '0987654321',
            statement: 'Tôi thấy chị K bị hóa chất rơi vào tay',
          },
        ],
        related_risk_id: 'risk_002',
        related_risk_code: 'RISK-2025-002',
        status: 'action_required',
        workflow_id: 'wf_incident_001',
        investigation_completed_date: '2025-03-19',
        investigator_id: 'user_003',
        investigator_name: 'Lê Văn C',
        reported_date: '2025-03-18T10:30:00Z',
        related_actions: ['action_005', 'action_006'],
        created_by: 'user_008',
        created_at: '2025-03-18T10:30:00Z',
        updated_by: 'user_003',
        updated_at: '2025-03-19T14:00:00Z',
      },
    ];

    sampleIncidents.forEach(incident => {
      this.incidents.set(incident.id, incident);
    });
  }

  /**
   * Create new incident
   */
  createIncident(
    incidentData: Omit<Incident, 'id' | 'created_at' | 'updated_at' | 'created_by' | 'updated_by'>
  ): Incident {
    const incident: Incident = {
      ...incidentData,
      id: `incident_${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: 'SYSTEM',
      updated_by: 'SYSTEM',
    };

    this.incidents.set(incident.id, incident);
    return incident;
  }

  /**
   * Update incident
   */
  updateIncident(id: string, updates: Partial<Incident>): Incident | null {
    const incident = this.incidents.get(id);
    if (!incident) return null;

    const updated: Incident = {
      ...incident,
      ...updates,
      updated_at: new Date().toISOString(),
      updated_by: updates.updated_by || 'SYSTEM',
    };

    this.incidents.set(id, updated);
    return updated;
  }

  /**
   * Get incident by ID
   */
  getIncident(id: string): Incident | null {
    return this.incidents.get(id) || null;
  }

  /**
   * Get all incidents
   */
  getAllIncidents(): Incident[] {
    const result: Incident[] = [];
    this.incidents.forEach(incident => result.push(incident));
    return result;
  }

  /**
   * Get incidents by status
   */
  getIncidentsByStatus(status: IncidentStatus): Incident[] {
    const result: Incident[] = [];
    this.incidents.forEach(incident => {
      if (incident.status === status) result.push(incident);
    });
    return result;
  }

  /**
   * Get incidents by type
   */
  getIncidentsByType(type: IncidentType): Incident[] {
    const result: Incident[] = [];
    this.incidents.forEach(incident => {
      if (incident.type === type) result.push(incident);
    });
    return result;
  }

  /**
   * Get critical incidents
   */
  getCriticalIncidents(): Incident[] {
    const result: Incident[] = [];
    this.incidents.forEach(incident => {
      if (incident.severity === 'critical' || incident.severity === 'fatal') {
        result.push(incident);
      }
    });
    return result;
  }

  /**
   * Get open incidents
   */
  getOpenIncidents(): Incident[] {
    const result: Incident[] = [];
    this.incidents.forEach(incident => {
      if (incident.status !== 'closed') result.push(incident);
    });
    return result;
  }

  /**
   * Get incidents by location
   */
  getIncidentsByLocation(location_id: string): Incident[] {
    const result: Incident[] = [];
    this.incidents.forEach(incident => {
      if (incident.location_id === location_id) result.push(incident);
    });
    return result;
  }

  /**
   * Get incidents related to risk
   */
  getIncidentsByRisk(risk_id: string): Incident[] {
    const result: Incident[] = [];
    this.incidents.forEach(incident => {
      if (incident.related_risk_id === risk_id) result.push(incident);
    });
    return result;
  }

  /**
   * Create root cause analysis
   */
  createRCA(
    incident_id: string,
    method: RCAMethod,
    analysis_data: Record<string, any>,
    root_causes: string[],
    completed_by: string
  ): RootCauseAnalysis {
    const rca: RootCauseAnalysis = {
      id: `rca_${Date.now()}`,
      incident_id,
      method,
      analysis_data,
      root_causes,
      completed_date: new Date().toISOString(),
      completed_by,
      created_at: new Date().toISOString(),
    };

    this.rcaAnalyses.set(rca.id, rca);

    // Update incident with RCA
    const incident = this.incidents.get(incident_id);
    if (incident) {
      incident.root_cause_analysis = rca;
      this.incidents.set(incident_id, incident);
    }

    return rca;
  }

  /**
   * Get RCA by ID
   */
  getRCA(id: string): RootCauseAnalysis | null {
    return this.rcaAnalyses.get(id) || null;
  }

  /**
   * Get RCA by incident
   */
  getRCAByIncident(incident_id: string): RootCauseAnalysis | null {
    let result: RootCauseAnalysis | null = null;
    this.rcaAnalyses.forEach(rca => {
      if (rca.incident_id === incident_id) result = rca;
    });
    return result;
  }

  /**
   * Get statistics
   */
  getStatistics(): IncidentStats {
    const incidents = this.getAllIncidents();
    const thisMonth = new Date();
    const lastMonth = new Date(thisMonth.getFullYear(), thisMonth.getMonth() - 1);

    const stats: IncidentStats = {
      total_incidents: incidents.length,
      by_type: {
        near_miss: 0,
        unsafe_act: 0,
        unsafe_condition: 0,
        incident: 0,
        accident: 0,
      },
      by_severity: {
        minor: 0,
        serious: 0,
        critical: 0,
        fatal: 0,
      },
      by_status: {
        reported: 0,
        investigating: 0,
        action_required: 0,
        closed: 0,
      },
      open_incidents: 0,
      critical_incidents: 0,
      trend_this_month: 0,
      trend_last_month: 0,
    };

    incidents.forEach(incident => {
      stats.by_type[incident.type]++;
      stats.by_severity[incident.severity]++;
      stats.by_status[incident.status]++;

      if (incident.status !== 'closed') stats.open_incidents++;
      if (incident.severity === 'critical' || incident.severity === 'fatal') {
        stats.critical_incidents++;
      }

      const incidentDate = new Date(incident.reported_date);
      if (incidentDate.getMonth() === thisMonth.getMonth()) {
        stats.trend_this_month++;
      }
      if (incidentDate.getMonth() === lastMonth.getMonth()) {
        stats.trend_last_month++;
      }
    });

    return stats;
  }

  /**
   * Delete incident
   */
  deleteIncident(id: string): boolean {
    return this.incidents.delete(id);
  }
}

/**
 * Singleton instance
 */
let incidentService: IncidentManagementService | null = null;

export function getIncidentManagementService(): IncidentManagementService {
  if (!incidentService) {
    incidentService = new IncidentManagementService();
  }
  return incidentService;
}
