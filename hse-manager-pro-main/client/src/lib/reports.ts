/**
 * Report Generation Service
 * Tạo báo cáo HSE theo định dạng khác nhau
 */

import { getDatabaseService } from './database';
import { t, getCurrentLanguage, Language } from './i18n';

export interface ReportConfig {
  title: string;
  dateRange: {
    start: Date;
    end: Date;
  };
  modules: ('incidents' | 'risks' | 'training' | 'inspections' | 'compliance')[];
  format: 'pdf' | 'csv' | 'json' | 'html';
  language: Language;
}

/**
 * Report Generator Service
 */
export class ReportGenerator {
  private databaseService = getDatabaseService();

  /**
   * Generate comprehensive HSE report
   */
  async generateReport(config: ReportConfig): Promise<string> {
    const reportData = await this.collectReportData(config);

    switch (config.format) {
      case 'csv':
        return this.generateCSV(reportData);
      case 'json':
        return this.generateJSON(reportData);
      case 'html':
        return this.generateHTML(reportData, config);
      case 'pdf':
        return this.generatePDF(reportData, config);
      default:
        return this.generateJSON(reportData);
    }
  }

  /**
   * Collect data for report
   */
  private async collectReportData(config: ReportConfig) {
    const data: Record<string, any> = {
      metadata: {
        title: config.title,
        generatedAt: new Date().toISOString(),
        dateRange: config.dateRange,
        language: config.language,
      },
    };

    for (const module of config.modules) {
      switch (module) {
        case 'incidents':
          data.incidents = await this.getIncidentsReport(config.dateRange);
          break;
        case 'risks':
          data.risks = await this.getRisksReport(config.dateRange);
          break;
        case 'training':
          data.training = await this.getTrainingReport(config.dateRange);
          break;
        case 'inspections':
          data.inspections = await this.getInspectionsReport(config.dateRange);
          break;
        case 'compliance':
          data.compliance = await this.getComplianceReport(config.dateRange);
          break;
      }
    }

    return data;
  }

  /**
   * Get incidents report
   */
  private async getIncidentsReport(dateRange: { start: Date; end: Date }) {
    const incidents = await this.databaseService.getIncidents();
    const filtered = incidents.filter(i => {
      const date = new Date(i.date);
      return date >= dateRange.start && date <= dateRange.end;
    });

    return {
      total: filtered.length,
      bySeverity: {
        critical: filtered.filter(i => i.severity === 'critical').length,
        high: filtered.filter(i => i.severity === 'high').length,
        medium: filtered.filter(i => i.severity === 'medium').length,
        low: filtered.filter(i => i.severity === 'low').length,
      },
      byStatus: {
        open: filtered.filter(i => i.status === 'open').length,
        investigating: filtered.filter(i => i.status === 'investigating').length,
        closed: filtered.filter(i => i.status === 'closed').length,
      },
      details: filtered,
    };
  }

  /**
   * Get risks report
   */
  private async getRisksReport(dateRange: { start: Date; end: Date }) {
    const risks = await this.databaseService.getRisks();
    const filtered = risks.filter(r => {
      const date = new Date(r.createdAt);
      return date >= dateRange.start && date <= dateRange.end;
    });

    return {
      total: filtered.length,
      byLevel: {
        critical: filtered.filter(r => r.riskLevel === 'critical').length,
        high: filtered.filter(r => r.riskLevel === 'high').length,
        medium: filtered.filter(r => r.riskLevel === 'medium').length,
        low: filtered.filter(r => r.riskLevel === 'low').length,
      },
      averageRiskScore: filtered.reduce((sum, r) => sum + (r.likelihood * r.consequence), 0) / filtered.length || 0,
      details: filtered,
    };
  }

  /**
   * Get training report
   */
  private async getTrainingReport(dateRange: { start: Date; end: Date }) {
    const trainings = await this.databaseService.getTraining();
    const filtered = trainings.filter(t => {
      const date = new Date(t.completionDate);
      return date >= dateRange.start && date <= dateRange.end;
    });

    return {
      total: filtered.length,
      byStatus: {
        valid: filtered.filter(t => t.status === 'valid').length,
        expiring_soon: filtered.filter(t => t.status === 'expiring_soon').length,
        expired: filtered.filter(t => t.status === 'expired').length,
      },
      complianceRate: filtered.length > 0 ? (filtered.filter(t => t.status === 'valid').length / filtered.length * 100).toFixed(2) : '0',
      details: filtered,
    };
  }

  /**
   * Get inspections report
   */
  private async getInspectionsReport(dateRange: { start: Date; end: Date }) {
    const inspections = await this.databaseService.getInspections();
    const filtered = inspections.filter(i => {
      const date = new Date(i.date);
      return date >= dateRange.start && date <= dateRange.end;
    });

    return {
      total: filtered.length,
      byStatus: {
        passed: filtered.filter(i => i.status === 'passed').length,
        partial: filtered.filter(i => i.status === 'partial').length,
        failed: filtered.filter(i => i.status === 'failed').length,
      },
      passRate: filtered.length > 0 ? (filtered.filter(i => i.status === 'passed').length / filtered.length * 100).toFixed(2) : '0',
      details: filtered,
    };
  }

  /**
   * Get compliance report
   */
  private async getComplianceReport(dateRange: { start: Date; end: Date }) {
    const categories = await this.databaseService.getCategories();
    const avgComplianceScore = categories.length > 0 
      ? (categories.reduce((sum, c) => sum + c.complianceScore, 0) / categories.length).toFixed(2)
      : '0';

    return {
      totalCategories: categories.length,
      averageComplianceScore: avgComplianceScore,
      byGroup: {
        environment: categories.filter(c => c.group === 'environment').length,
        health: categories.filter(c => c.group === 'health').length,
        safety: categories.filter(c => c.group === 'safety').length,
        emergency: categories.filter(c => c.group === 'emergency').length,
        general: categories.filter(c => c.group === 'general').length,
      },
      details: categories,
    };
  }

  /**
   * Generate CSV
   */
  private generateCSV(data: Record<string, any>): string {
    let csv = '';

    // Header
    csv += `HSE Report\n`;
    csv += `Generated: ${data.metadata.generatedAt}\n`;
    csv += `Date Range: ${data.metadata.dateRange.start} to ${data.metadata.dateRange.end}\n\n`;

    // Incidents
    if (data.incidents) {
      csv += `Incidents Report\n`;
      csv += `Total,Critical,High,Medium,Low\n`;
      csv += `${data.incidents.total},${data.incidents.bySeverity.critical},${data.incidents.bySeverity.high},${data.incidents.bySeverity.medium},${data.incidents.bySeverity.low}\n\n`;
    }

    // Risks
    if (data.risks) {
      csv += `Risks Report\n`;
      csv += `Total,Critical,High,Medium,Low,Average Risk Score\n`;
      csv += `${data.risks.total},${data.risks.byLevel.critical},${data.risks.byLevel.high},${data.risks.byLevel.medium},${data.risks.byLevel.low},${data.risks.averageRiskScore.toFixed(2)}\n\n`;
    }

    return csv;
  }

  /**
   * Generate JSON
   */
  private generateJSON(data: Record<string, any>): string {
    return JSON.stringify(data, null, 2);
  }

  /**
   * Generate HTML
   */
  private generateHTML(data: Record<string, any>, config: ReportConfig): string {
    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${config.title}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    h1 { color: #10B981; }
    h2 { color: #059669; margin-top: 30px; }
    table { border-collapse: collapse; width: 100%; margin: 20px 0; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background-color: #f0f0f0; }
    .summary { background-color: #f9fafb; padding: 15px; border-radius: 5px; margin: 15px 0; }
    .metric { display: inline-block; margin-right: 30px; }
    .metric-value { font-size: 24px; font-weight: bold; color: #10B981; }
  </style>
</head>
<body>
  <h1>${config.title}</h1>
  <p>Generated: ${new Date(data.metadata.generatedAt).toLocaleString()}</p>
  <p>Date Range: ${data.metadata.dateRange.start.toLocaleDateString()} to ${data.metadata.dateRange.end.toLocaleDateString()}</p>

  ${data.incidents ? `
    <h2>Incidents Report</h2>
    <div class="summary">
      <div class="metric">
        <div>Total Incidents</div>
        <div class="metric-value">${data.incidents.total}</div>
      </div>
      <div class="metric">
        <div>Critical</div>
        <div class="metric-value" style="color: #dc2626;">${data.incidents.bySeverity.critical}</div>
      </div>
      <div class="metric">
        <div>High</div>
        <div class="metric-value" style="color: #f59e0b;">${data.incidents.bySeverity.high}</div>
      </div>
    </div>
  ` : ''}

  ${data.risks ? `
    <h2>Risks Report</h2>
    <div class="summary">
      <div class="metric">
        <div>Total Risks</div>
        <div class="metric-value">${data.risks.total}</div>
      </div>
      <div class="metric">
        <div>Average Risk Score</div>
        <div class="metric-value">${data.risks.averageRiskScore.toFixed(2)}</div>
      </div>
    </div>
  ` : ''}

  ${data.compliance ? `
    <h2>Compliance Report</h2>
    <div class="summary">
      <div class="metric">
        <div>Average Compliance Score</div>
        <div class="metric-value">${data.compliance.averageComplianceScore}%</div>
      </div>
    </div>
  ` : ''}

</body>
</html>
    `;
    return html;
  }

  /**
   * Generate PDF (requires external library)
   */
  private generatePDF(data: Record<string, any>, config: ReportConfig): string {
    // This would require a PDF library like jsPDF
    // For now, return JSON as fallback
    console.log('PDF generation requires external library');
    return this.generateJSON(data);
  }

  /**
   * Download report
   */
  async downloadReport(config: ReportConfig) {
    const content = await this.generateReport(config);
    const blob = new Blob([content], { type: this.getMimeType(config.format) });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hse-report-${new Date().toISOString().split('T')[0]}.${config.format}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Get MIME type
   */
  private getMimeType(format: string): string {
    const mimeTypes: Record<string, string> = {
      csv: 'text/csv',
      json: 'application/json',
      html: 'text/html',
      pdf: 'application/pdf',
    };
    return mimeTypes[format] || 'text/plain';
  }
}

/**
 * Singleton instance
 */
let reportGenerator: ReportGenerator | null = null;

export function getReportGenerator(): ReportGenerator {
  if (!reportGenerator) {
    reportGenerator = new ReportGenerator();
  }
  return reportGenerator;
}
