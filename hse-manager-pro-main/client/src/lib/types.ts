// HSE Manager Pro - Type Definitions

export type Severity = 'low' | 'medium' | 'high' | 'critical';
export type IncidentType = 'accident' | 'near_miss' | 'hazard' | 'unsafe_act';
export type IncidentStatus = 'open' | 'investigating' | 'closed' | 'pending';
export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type Area = 'factory' | 'warehouse' | 'office' | 'other';
export type InspectionType = 'routine' | 'special' | 'follow_up';
export type InspectionStatus = 'pending' | 'completed' | 'failed';
export type TrainingStatus = 'scheduled' | 'completed' | 'expired';
export type DocumentCategory = 'report' | 'template' | 'procedure' | 'policy';

export interface Incident {
  id: string;
  type: IncidentType;
  typeLabel: string;
  area: Area;
  areaLabel: string;
  description: string;
  date: string;
  time?: string;
  reporter: string;
  severity: Severity;
  status: IncidentStatus;
  affectedPeople: number;
  correctiveAction?: string;
  attachments: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Risk {
  id: string;
  hazard: string;
  area: Area;
  areaLabel: string;
  likelihood: number; // 1-5
  consequence: number; // 1-5
  level: number; // likelihood * consequence
  levelLabel: RiskLevel;
  status: 'open' | 'closed';
  controls: string;
  deadline?: string;
  assessor: string;
  reviewDate?: string;
  createdAt: string;
}

export interface Inspection {
  id: string;
  area: Area;
  areaLabel: string;
  type: InspectionType;
  typeLabel: string;
  date: string;
  inspector: string;
  status: InspectionStatus;
  result?: 'pass' | 'fail';
  content: string;
  findings?: string[];
  createdAt: string;
}

export interface Training {
  id: string;
  name: string;
  type: string;
  typeLabel: string;
  date: string;
  participants?: string;
  validity?: number; // months
  status: TrainingStatus;
  instructor?: string;
  expiryDate?: string;
  createdAt: string;
}

export interface Document {
  id: string;
  name: string;
  category: DocumentCategory;
  type: string;
  size: string;
  date: string;
  uploader: string;
  description?: string;
  tags?: string[];
  url?: string;
  createdAt: string;
}

export interface SOP {
  id: string;
  code: string;
  name: string;
  category: string;
  version: string;
  effectiveDate: string;
  reviewDate: string;
  status: 'active' | 'inactive' | 'archived';
  content: string;
  approver: string;
  attachments?: string[];
  createdAt: string;
}

export interface Budget {
  id: string;
  item: string;
  amount: number;
  description?: string;
  date: string;
  type: string;
  attachments?: string[];
  createdAt: string;
}

export interface Legal {
  id: string;
  name: string;
  number?: string;
  type: string;
  typeLabel: string;
  date: string;
  effectiveDate?: string;
  content: string;
  url?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalIncidents: number;
  openIncidents: number;
  highRiskItems: number;
  completedInspections: number;
  pendingTrainings: number;
  budgetUtilization: number;
}

export interface AppData {
  incidents: Incident[];
  risks: Risk[];
  inspections: Inspection[];
  training: Training[];
  documents: Document[];
  sops: SOP[];
  budget: {
    total: number;
    items: Budget[];
  };
  legal: Legal[];
  notifications: Notification[];
  lastUpdated: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  date: string;
  read: boolean;
}
