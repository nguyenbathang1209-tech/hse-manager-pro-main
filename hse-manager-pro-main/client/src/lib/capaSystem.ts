/**
 * CAPA System Module
 * Corrective and Preventive Action management with escalation
 */

export type ActionSource = 'incident' | 'inspection' | 'risk' | 'audit' | 'other';
export type ActionStatus = 'open' | 'in_progress' | 'overdue' | 'closed';
export type ActionPriority = 'low' | 'medium' | 'high' | 'critical';
export type EscalationLevel = 1 | 2 | 3;

export interface ActionEscalation {
  id: string;
  action_id: string;
  escalated_to_id: string;
  escalated_to_name: string;
  escalation_level: EscalationLevel;
  escalation_date: string;
  reason: string;
  resolved: boolean;
  resolved_date?: string;
}

export interface Action {
  id: string;
  org_id: string;
  code: string;
  
  // Basic Info
  title: string;
  description: string;
  source: ActionSource;
  source_id: string; // incident_id, inspection_id, risk_id, etc.
  
  // Assignment
  assigned_to_id: string;
  assigned_to_name: string;
  assigned_by_id: string;
  assigned_by_name: string;
  
  // Dates
  assigned_date: string;
  due_date: string;
  target_completion_date: string;
  actual_completion_date?: string;
  
  // Status & Priority
  status: ActionStatus;
  priority: ActionPriority;
  workflow_id: string;
  
  // Escalation
  escalations: ActionEscalation[];
  is_escalated: boolean;
  escalation_level: EscalationLevel;
  
  // Verification
  verification_evidence?: string;
  verified_by_id?: string;
  verified_by_name?: string;
  verification_date?: string;
  
  // Audit Trail
  created_by: string;
  created_at: string;
  updated_by: string;
  updated_at: string;
}

export interface ActionStats {
  total_actions: number;
  by_status: Record<ActionStatus, number>;
  by_priority: Record<ActionPriority, number>;
  open_actions: number;
  overdue_actions: number;
  due_this_week: number;
  due_this_month: number;
  escalated_actions: number;
  average_completion_time: number;
}

/**
 * CAPA System Service
 */
export class CAPASystemService {
  private actions: Map<string, Action> = new Map();
  private escalations: Map<string, ActionEscalation> = new Map();

  constructor() {
    this.initializeSampleActions();
  }

  /**
   * Initialize sample actions
   */
  private initializeSampleActions() {
    const sampleActions: Action[] = [
      {
        id: 'action_001',
        org_id: 'org_default',
        code: 'ACT-2025-001',
        title: 'Lắp đặt bảo vệ an toàn cho máy CNC',
        description: 'Lắp đặt bảo vệ an toàn cho các bộ phận quay của máy CNC',
        source: 'risk',
        source_id: 'risk_001',
        assigned_to_id: 'user_009',
        assigned_to_name: 'Nguyễn Văn M',
        assigned_by_id: 'user_002',
        assigned_by_name: 'Trần Thị B',
        assigned_date: '2025-03-15',
        due_date: '2025-04-15',
        target_completion_date: '2025-04-15',
        actual_completion_date: '2025-04-10',
        status: 'closed',
        priority: 'high',
        workflow_id: 'wf_action_001',
        escalations: [],
        is_escalated: false,
        escalation_level: 1,
        verification_evidence: 'Hình ảnh bảo vệ được lắp đặt',
        verified_by_id: 'user_002',
        verified_by_name: 'Trần Thị B',
        verification_date: '2025-04-11',
        created_by: 'user_002',
        created_at: '2025-03-15T10:00:00Z',
        updated_by: 'user_002',
        updated_at: '2025-04-11T14:00:00Z',
      },
      {
        id: 'action_002',
        org_id: 'org_default',
        code: 'ACT-2025-002',
        title: 'Cải thiện hệ thống thông gió kho hóa chất',
        description: 'Nâng cấp hệ thống thông gió để giảm nguy hiểm từ hóa chất',
        source: 'risk',
        source_id: 'risk_002',
        assigned_to_id: 'user_010',
        assigned_to_name: 'Lê Văn N',
        assigned_by_id: 'user_003',
        assigned_by_name: 'Lê Văn C',
        assigned_date: '2025-02-01',
        due_date: '2025-05-01',
        target_completion_date: '2025-05-01',
        status: 'in_progress',
        priority: 'critical',
        workflow_id: 'wf_action_001',
        escalations: [],
        is_escalated: false,
        escalation_level: 1,
        created_by: 'user_003',
        created_at: '2025-02-01T09:00:00Z',
        updated_by: 'user_003',
        updated_at: '2025-03-22T11:00:00Z',
      },
      {
        id: 'action_003',
        org_id: 'org_default',
        code: 'ACT-2025-003',
        title: 'Đào tạo an toàn hóa chất cho nhân viên',
        description: 'Tổ chức khóa đào tạo an toàn hóa chất cho tất cả nhân viên kho',
        source: 'incident',
        source_id: 'incident_002',
        assigned_to_id: 'user_011',
        assigned_to_name: 'Phạm Thị O',
        assigned_by_id: 'user_003',
        assigned_by_name: 'Lê Văn C',
        assigned_date: '2025-03-19',
        due_date: '2025-04-19',
        target_completion_date: '2025-04-19',
        status: 'overdue',
        priority: 'high',
        workflow_id: 'wf_action_001',
        escalations: [],
        is_escalated: true,
        escalation_level: 2,
        created_by: 'user_003',
        created_at: '2025-03-19T14:00:00Z',
        updated_by: 'user_003',
        updated_at: '2025-03-23T09:00:00Z',
      },
    ];

    sampleActions.forEach(action => {
      this.actions.set(action.id, action);
    });
  }

  /**
   * Create new action
   */
  createAction(
    actionData: Omit<Action, 'id' | 'created_at' | 'updated_at' | 'created_by' | 'updated_by'>
  ): Action {
    const action: Action = {
      ...actionData,
      id: `action_${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_by: 'SYSTEM',
      updated_by: 'SYSTEM',
    };

    this.actions.set(action.id, action);
    return action;
  }

  /**
   * Update action
   */
  updateAction(id: string, updates: Partial<Action>): Action | null {
    const action = this.actions.get(id);
    if (!action) return null;

    const updated: Action = {
      ...action,
      ...updates,
      updated_at: new Date().toISOString(),
      updated_by: updates.updated_by || 'SYSTEM',
    };

    this.actions.set(id, updated);
    return updated;
  }

  /**
   * Get action by ID
   */
  getAction(id: string): Action | null {
    return this.actions.get(id) || null;
  }

  /**
   * Get all actions
   */
  getAllActions(): Action[] {
    const result: Action[] = [];
    this.actions.forEach(action => result.push(action));
    return result;
  }

  /**
   * Get actions by status
   */
  getActionsByStatus(status: ActionStatus): Action[] {
    const result: Action[] = [];
    this.actions.forEach(action => {
      if (action.status === status) result.push(action);
    });
    return result;
  }

  /**
   * Get open actions
   */
  getOpenActions(): Action[] {
    const result: Action[] = [];
    this.actions.forEach(action => {
      if (action.status !== 'closed') result.push(action);
    });
    return result;
  }

  /**
   * Get overdue actions
   */
  getOverdueActions(): Action[] {
    const result: Action[] = [];
    const today = new Date();
    this.actions.forEach(action => {
      const dueDate = new Date(action.due_date);
      if (dueDate < today && action.status !== 'closed') {
        result.push(action);
      }
    });
    return result;
  }

  /**
   * Get actions due this week
   */
  getActionsDueThisWeek(): Action[] {
    const result: Action[] = [];
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);

    this.actions.forEach(action => {
      const dueDate = new Date(action.due_date);
      if (dueDate >= today && dueDate <= nextWeek && action.status !== 'closed') {
        result.push(action);
      }
    });
    return result;
  }

  /**
   * Get actions by priority
   */
  getActionsByPriority(priority: ActionPriority): Action[] {
    const result: Action[] = [];
    this.actions.forEach(action => {
      if (action.priority === priority) result.push(action);
    });
    return result;
  }

  /**
   * Get actions assigned to user
   */
  getActionsByAssignee(user_id: string): Action[] {
    const result: Action[] = [];
    this.actions.forEach(action => {
      if (action.assigned_to_id === user_id) result.push(action);
    });
    return result;
  }

  /**
   * Get actions by source
   */
  getActionsBySource(source: ActionSource, source_id: string): Action[] {
    const result: Action[] = [];
    this.actions.forEach(action => {
      if (action.source === source && action.source_id === source_id) {
        result.push(action);
      }
    });
    return result;
  }

  /**
   * Escalate action
   */
  escalateAction(
    action_id: string,
    escalated_to_id: string,
    escalated_to_name: string,
    reason: string
  ): ActionEscalation | null {
    const action = this.actions.get(action_id);
    if (!action) return null;

    const escalation: ActionEscalation = {
      id: `esc_${Date.now()}`,
      action_id,
      escalated_to_id,
      escalated_to_name,
      escalation_level: (action.escalation_level + 1) as EscalationLevel,
      escalation_date: new Date().toISOString(),
      reason,
      resolved: false,
    };

    this.escalations.set(escalation.id, escalation);
    action.escalations.push(escalation);
    action.is_escalated = true;
    action.escalation_level = escalation.escalation_level;

    this.actions.set(action_id, action);
    return escalation;
  }

  /**
   * Resolve escalation
   */
  resolveEscalation(escalation_id: string): ActionEscalation | null {
    const escalation = this.escalations.get(escalation_id);
    if (!escalation) return null;

    escalation.resolved = true;
    escalation.resolved_date = new Date().toISOString();

    this.escalations.set(escalation_id, escalation);
    return escalation;
  }

  /**
   * Get escalations for action
   */
  getEscalations(action_id: string): ActionEscalation[] {
    const result: ActionEscalation[] = [];
    this.escalations.forEach(escalation => {
      if (escalation.action_id === action_id) result.push(escalation);
    });
    return result;
  }

  /**
   * Get statistics
   */
  getStatistics(): ActionStats {
    const actions = this.getAllActions();
    const today = new Date();
    const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
    const nextMonth = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    const stats: ActionStats = {
      total_actions: actions.length,
      by_status: {
        open: 0,
        in_progress: 0,
        overdue: 0,
        closed: 0,
      },
      by_priority: {
        low: 0,
        medium: 0,
        high: 0,
        critical: 0,
      },
      open_actions: 0,
      overdue_actions: 0,
      due_this_week: 0,
      due_this_month: 0,
      escalated_actions: 0,
      average_completion_time: 0,
    };

    let totalCompletionTime = 0;
    let completedCount = 0;

    actions.forEach(action => {
      stats.by_status[action.status]++;
      stats.by_priority[action.priority]++;

      if (action.status !== 'closed') {
        stats.open_actions++;
      }

      if (action.status === 'overdue') {
        stats.overdue_actions++;
      }

      const dueDate = new Date(action.due_date);
      if (dueDate <= nextWeek && action.status !== 'closed') {
        stats.due_this_week++;
      }
      if (dueDate <= nextMonth && action.status !== 'closed') {
        stats.due_this_month++;
      }

      if (action.is_escalated) {
        stats.escalated_actions++;
      }

      if (action.status === 'closed' && action.actual_completion_date) {
        const assignedDate = new Date(action.assigned_date);
        const completionDate = new Date(action.actual_completion_date);
        const timeDiff = completionDate.getTime() - assignedDate.getTime();
        totalCompletionTime += timeDiff;
        completedCount++;
      }
    });

    if (completedCount > 0) {
      stats.average_completion_time = Math.round(totalCompletionTime / completedCount / (1000 * 60 * 60 * 24));
    }

    return stats;
  }

  /**
   * Delete action
   */
  deleteAction(id: string): boolean {
    return this.actions.delete(id);
  }
}

/**
 * Singleton instance
 */
let capaService: CAPASystemService | null = null;

export function getCAPASystemService(): CAPASystemService {
  if (!capaService) {
    capaService = new CAPASystemService();
  }
  return capaService;
}
