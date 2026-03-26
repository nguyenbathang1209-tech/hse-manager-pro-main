/**
 * Workflow Engine Module
 * Configurable workflow system for Incidents, Actions, Permits, etc.
 * NOT hardcoded status - fully configurable
 */

export type WorkflowType = 'incident' | 'action' | 'permit' | 'inspection' | 'training';

export interface WorkflowState {
  id: string;
  name: string;
  label_vi: string;
  label_en: string;
  color: string;
  icon: string;
  description?: string;
}

export interface WorkflowTransition {
  id: string;
  from_state: string;
  to_state: string;
  label_vi: string;
  label_en: string;
  required_role?: string[];
  required_fields?: string[];
  auto_notification?: boolean;
  conditions?: TransitionCondition[];
}

export interface TransitionCondition {
  field: string;
  operator: 'equals' | 'greater_than' | 'less_than' | 'in' | 'not_empty';
  value: any;
}

export interface WorkflowDefinition {
  id: string;
  type: WorkflowType;
  name: string;
  description?: string;
  states: WorkflowState[];
  transitions: WorkflowTransition[];
  initial_state: string;
  final_states: string[];
  created_at: string;
  updated_at: string;
}

export interface WorkflowInstance {
  id: string;
  workflow_id: string;
  entity_id: string;
  entity_type: string;
  current_state: string;
  history: WorkflowHistoryEntry[];
  created_at: string;
  updated_at: string;
}

export interface WorkflowHistoryEntry {
  id: string;
  from_state: string;
  to_state: string;
  transition_id: string;
  changed_by: string;
  changed_at: string;
  reason?: string;
  metadata?: Record<string, any>;
}

/**
 * Workflow Engine Service
 */
export class WorkflowEngine {
  private workflows: Map<string, WorkflowDefinition> = new Map();
  private instances: Map<string, WorkflowInstance> = new Map();

  constructor() {
    this.initializeDefaultWorkflows();
  }

  /**
   * Initialize default workflows for HSE system
   */
  private initializeDefaultWorkflows() {
    // Incident Workflow
    const incidentWorkflow: WorkflowDefinition = {
      id: 'wf_incident_001',
      type: 'incident',
      name: 'Incident Management Workflow',
      description: 'Standard workflow for incident reporting and investigation',
      initial_state: 'reported',
      final_states: ['closed'],
      states: [
        {
          id: 'reported',
          name: 'Reported',
          label_vi: 'Đã báo cáo',
          label_en: 'Reported',
          color: '#FF6B6B',
          icon: '🔴',
          description: 'Incident has been reported',
        },
        {
          id: 'investigating',
          name: 'Investigating',
          label_vi: 'Đang điều tra',
          label_en: 'Investigating',
          color: '#FFA500',
          icon: '🔍',
          description: 'Investigation in progress',
        },
        {
          id: 'action_required',
          name: 'Action Required',
          label_vi: 'Cần hành động',
          label_en: 'Action Required',
          color: '#FFD700',
          icon: '⚠️',
          description: 'Corrective actions needed',
        },
        {
          id: 'closed',
          name: 'Closed',
          label_vi: 'Đã đóng',
          label_en: 'Closed',
          color: '#4CAF50',
          icon: '✓',
          description: 'Incident closed',
        },
      ],
      transitions: [
        {
          id: 'trans_001',
          from_state: 'reported',
          to_state: 'investigating',
          label_vi: 'Bắt đầu điều tra',
          label_en: 'Start Investigation',
          required_role: ['HSE_OFFICER', 'HSE_MANAGER'],
          required_fields: ['investigator_id'],
          auto_notification: true,
        },
        {
          id: 'trans_002',
          from_state: 'investigating',
          to_state: 'action_required',
          label_vi: 'Yêu cầu hành động',
          label_en: 'Require Actions',
          required_role: ['HSE_OFFICER', 'HSE_MANAGER'],
          required_fields: ['root_cause'],
          auto_notification: true,
        },
        {
          id: 'trans_003',
          from_state: 'action_required',
          to_state: 'closed',
          label_vi: 'Đóng sự cố',
          label_en: 'Close Incident',
          required_role: ['HSE_MANAGER'],
          required_fields: ['verification_date'],
          auto_notification: true,
        },
        {
          id: 'trans_004',
          from_state: 'reported',
          to_state: 'closed',
          label_vi: 'Đóng ngay',
          label_en: 'Close Immediately',
          required_role: ['HSE_MANAGER'],
          auto_notification: false,
        },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Action Workflow
    const actionWorkflow: WorkflowDefinition = {
      id: 'wf_action_001',
      type: 'action',
      name: 'Corrective Action Workflow',
      description: 'Workflow for tracking corrective and preventive actions',
      initial_state: 'open',
      final_states: ['closed'],
      states: [
        {
          id: 'open',
          name: 'Open',
          label_vi: 'Mở',
          label_en: 'Open',
          color: '#FF6B6B',
          icon: '🔴',
        },
        {
          id: 'in_progress',
          name: 'In Progress',
          label_vi: 'Đang thực hiện',
          label_en: 'In Progress',
          color: '#FFA500',
          icon: '⏳',
        },
        {
          id: 'overdue',
          name: 'Overdue',
          label_vi: 'Quá hạn',
          label_en: 'Overdue',
          color: '#FF0000',
          icon: '⛔',
        },
        {
          id: 'closed',
          name: 'Closed',
          label_vi: 'Đã đóng',
          label_en: 'Closed',
          color: '#4CAF50',
          icon: '✓',
        },
      ],
      transitions: [
        {
          id: 'trans_a01',
          from_state: 'open',
          to_state: 'in_progress',
          label_vi: 'Bắt đầu thực hiện',
          label_en: 'Start Execution',
          required_role: ['SUPERVISOR', 'HSE_OFFICER'],
          auto_notification: true,
        },
        {
          id: 'trans_a02',
          from_state: 'in_progress',
          to_state: 'closed',
          label_vi: 'Hoàn thành',
          label_en: 'Complete',
          required_role: ['SUPERVISOR', 'HSE_OFFICER'],
          required_fields: ['completion_date', 'verification_evidence'],
          auto_notification: true,
        },
        {
          id: 'trans_a03',
          from_state: 'open',
          to_state: 'overdue',
          label_vi: 'Đánh dấu quá hạn',
          label_en: 'Mark Overdue',
          required_role: ['HSE_MANAGER'],
          auto_notification: true,
        },
        {
          id: 'trans_a04',
          from_state: 'in_progress',
          to_state: 'overdue',
          label_vi: 'Đánh dấu quá hạn',
          label_en: 'Mark Overdue',
          required_role: ['HSE_MANAGER'],
          auto_notification: true,
        },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Permit to Work Workflow
    const permitWorkflow: WorkflowDefinition = {
      id: 'wf_permit_001',
      type: 'permit',
      name: 'Permit to Work Workflow',
      description: 'Workflow for hot work, confined space, electrical work permits',
      initial_state: 'draft',
      final_states: ['completed', 'cancelled'],
      states: [
        {
          id: 'draft',
          name: 'Draft',
          label_vi: 'Nháp',
          label_en: 'Draft',
          color: '#CCCCCC',
          icon: '📝',
        },
        {
          id: 'submitted',
          name: 'Submitted',
          label_vi: 'Đã gửi',
          label_en: 'Submitted',
          color: '#2196F3',
          icon: '📤',
        },
        {
          id: 'approved',
          name: 'Approved',
          label_vi: 'Đã phê duyệt',
          label_en: 'Approved',
          color: '#4CAF50',
          icon: '✓',
        },
        {
          id: 'in_progress',
          name: 'In Progress',
          label_vi: 'Đang thực hiện',
          label_en: 'In Progress',
          color: '#FFA500',
          icon: '⏳',
        },
        {
          id: 'completed',
          name: 'Completed',
          label_vi: 'Hoàn thành',
          label_en: 'Completed',
          color: '#4CAF50',
          icon: '✓',
        },
        {
          id: 'cancelled',
          name: 'Cancelled',
          label_vi: 'Đã hủy',
          label_en: 'Cancelled',
          color: '#F44336',
          icon: '✗',
        },
      ],
      transitions: [
        {
          id: 'trans_p01',
          from_state: 'draft',
          to_state: 'submitted',
          label_vi: 'Gửi phê duyệt',
          label_en: 'Submit for Approval',
          required_role: ['WORKER', 'SUPERVISOR'],
          auto_notification: true,
        },
        {
          id: 'trans_p02',
          from_state: 'submitted',
          to_state: 'approved',
          label_vi: 'Phê duyệt',
          label_en: 'Approve',
          required_role: ['SUPERVISOR', 'HSE_OFFICER'],
          auto_notification: true,
        },
        {
          id: 'trans_p03',
          from_state: 'approved',
          to_state: 'in_progress',
          label_vi: 'Bắt đầu công việc',
          label_en: 'Start Work',
          required_role: ['WORKER', 'SUPERVISOR'],
          auto_notification: false,
        },
        {
          id: 'trans_p04',
          from_state: 'in_progress',
          to_state: 'completed',
          label_vi: 'Hoàn thành công việc',
          label_en: 'Complete Work',
          required_role: ['SUPERVISOR'],
          auto_notification: true,
        },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.workflows.set(incidentWorkflow.id, incidentWorkflow);
    this.workflows.set(actionWorkflow.id, actionWorkflow);
    this.workflows.set(permitWorkflow.id, permitWorkflow);
  }

  /**
   * Get workflow definition by type
   */
  getWorkflowByType(type: WorkflowType): WorkflowDefinition | undefined {
    let result: WorkflowDefinition | undefined = undefined;
    this.workflows.forEach(workflow => {
      if (workflow.type === type) {
        result = workflow;
      }
    });
    return result;
  }

  /**
   * Create workflow instance
   */
  createInstance(
    workflow_id: string,
    entity_id: string,
    entity_type: string
  ): WorkflowInstance | null {
    const workflow = this.workflows.get(workflow_id);
    if (!workflow) return null;

    const instance: WorkflowInstance = {
      id: `inst_${Date.now()}`,
      workflow_id,
      entity_id,
      entity_type,
      current_state: workflow.initial_state,
      history: [
        {
          id: `hist_${Date.now()}`,
          from_state: 'START',
          to_state: workflow.initial_state,
          transition_id: 'INIT',
          changed_by: 'SYSTEM',
          changed_at: new Date().toISOString(),
        },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.instances.set(instance.id, instance);
    return instance;
  }

  /**
   * Transition to next state
   */
  transition(
    instance_id: string,
    to_state: string,
    changed_by: string,
    reason?: string,
    metadata?: Record<string, any>
  ): { success: boolean; error?: string; instance?: WorkflowInstance } {
    const instance = this.instances.get(instance_id);
    if (!instance) {
      return { success: false, error: 'Instance not found' };
    }

    const workflow = this.workflows.get(instance.workflow_id);
    if (!workflow) {
      return { success: false, error: 'Workflow not found' };
    }

    // Find valid transition
    const transition = workflow.transitions.find(
      t => t.from_state === instance.current_state && t.to_state === to_state
    );

    if (!transition) {
      return {
        success: false,
        error: `No transition from ${instance.current_state} to ${to_state}`,
      };
    }

    // Check conditions
    if (transition.conditions) {
      for (const condition of transition.conditions) {
        if (!this.evaluateCondition(condition, metadata || {})) {
          return { success: false, error: `Condition failed: ${condition.field}` };
        }
      }
    }

    // Record transition
    const historyEntry: WorkflowHistoryEntry = {
      id: `hist_${Date.now()}`,
      from_state: instance.current_state,
      to_state,
      transition_id: transition.id,
      changed_by,
      changed_at: new Date().toISOString(),
      reason,
      metadata,
    };

    instance.history.push(historyEntry);
    instance.current_state = to_state;
    instance.updated_at = new Date().toISOString();

    this.instances.set(instance_id, instance);

    return { success: true, instance };
  }

  /**
   * Evaluate transition condition
   */
  private evaluateCondition(condition: TransitionCondition, data: Record<string, any>): boolean {
    const fieldValue = data[condition.field];

    switch (condition.operator) {
      case 'equals':
        return fieldValue === condition.value;
      case 'greater_than':
        return fieldValue > condition.value;
      case 'less_than':
        return fieldValue < condition.value;
      case 'in':
        return Array.isArray(condition.value) && condition.value.includes(fieldValue);
      case 'not_empty':
        return fieldValue !== null && fieldValue !== undefined && fieldValue !== '';
      default:
        return false;
    }
  }

  /**
   * Get available transitions
   */
  getAvailableTransitions(instance_id: string): WorkflowTransition[] {
    const instance = this.instances.get(instance_id);
    if (!instance) return [];

    const workflow = this.workflows.get(instance.workflow_id);
    if (!workflow) return [];

    return workflow.transitions.filter(t => t.from_state === instance.current_state);
  }

  /**
   * Get workflow history
   */
  getHistory(instance_id: string): WorkflowHistoryEntry[] {
    const instance = this.instances.get(instance_id);
    return instance?.history || [];
  }

  /**
   * Get current state
   */
  getCurrentState(instance_id: string): string | null {
    const instance = this.instances.get(instance_id);
    return instance?.current_state || null;
  }

  /**
   * Check if workflow is in final state
   */
  isInFinalState(instance_id: string): boolean {
    const instance = this.instances.get(instance_id);
    if (!instance) return false;

    const workflow = this.workflows.get(instance.workflow_id);
    if (!workflow) return false;

    return workflow.final_states.includes(instance.current_state);
  }

  /**
   * Create custom workflow
   */
  createCustomWorkflow(definition: Omit<WorkflowDefinition, 'id' | 'created_at' | 'updated_at'>): WorkflowDefinition {
    const workflow: WorkflowDefinition = {
      ...definition,
      id: `wf_custom_${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.workflows.set(workflow.id, workflow);
    return workflow;
  }

  /**
   * Get all workflows
   */
  getAllWorkflows(): WorkflowDefinition[] {
    const result: WorkflowDefinition[] = [];
    this.workflows.forEach(workflow => {
      result.push(workflow);
    });
    return result;
  }

  /**
   * Get workflow by ID
   */
  getWorkflowById(id: string): WorkflowDefinition | undefined {
    return this.workflows.get(id);
  }
}

/**
 * Singleton instance
 */
let workflowEngine: WorkflowEngine | null = null;

export function getWorkflowEngine(): WorkflowEngine {
  if (!workflowEngine) {
    workflowEngine = new WorkflowEngine();
  }
  return workflowEngine;
}
