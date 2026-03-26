/**
 * Auto-Reminders Service
 * Kiểm tra deadlines và tạo notifications tự động
 */

import { getDatabaseService } from './database';
import { t } from './i18n';

export class RemindersService {
  private checkInterval: NodeJS.Timeout | null = null;
  private readonly databaseService = getDatabaseService();

  /**
   * Start auto-checking reminders
   */
  startAutoReminders() {
    // Check immediately
    this.checkDeadlines();

    // Then check every hour
    this.checkInterval = setInterval(() => {
      this.checkDeadlines();
    }, 3600000); // 1 hour

    console.log('Auto-reminders started');
  }

  /**
   * Stop auto-checking reminders
   */
  stopAutoReminders() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
      console.log('Auto-reminders stopped');
    }
  }

  /**
   * Check all deadlines
   */
  async checkDeadlines() {
    try {
      await this.checkTrainingExpiry();
      await this.checkInspectionsDue();
      await this.checkIncidentsOpen();
      await this.checkRisksHighSeverity();
    } catch (error) {
      console.error('Error checking deadlines:', error);
    }
  }

  /**
   * Check training expiry dates
   */
  private async checkTrainingExpiry() {
    const trainings = await this.databaseService.getTraining();
    const today = new Date();

    for (const training of trainings) {
      const expiryDate = new Date(training.expiryDate);
      const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      // 30 days warning
      if (daysUntilExpiry === 30 && training.status !== 'expired') {
        await this.databaseService.addNotification({
          type: 'reminder',
          title: t('reminders.trainingExpiring'),
          message: `${training.name} - ${t('reminders.expiringIn')} 30 ${t('reminders.days')}`,
          module: 'training',
          resourceId: training.id,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }

      // 7 days warning
      if (daysUntilExpiry === 7 && training.status !== 'expired') {
        await this.databaseService.addNotification({
          type: 'alert',
          title: t('reminders.trainingUrgent'),
          message: `${training.name} - ${t('reminders.expiringIn')} 7 ${t('reminders.days')}`,
          module: 'training',
          resourceId: training.id,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }

      // Expired
      if (daysUntilExpiry < 0 && training.status !== 'expired') {
        await this.databaseService.addNotification({
          type: 'warning',
          title: t('reminders.trainingExpired'),
          message: `${training.name} - ${t('reminders.expiredSince')} ${Math.abs(daysUntilExpiry)} ${t('reminders.days')}`,
          module: 'training',
          resourceId: training.id,
          read: false,
          createdAt: new Date().toISOString(),
        });

        // Update training status
        await this.databaseService.updateTraining(training.id!, { status: 'expired' });
      }
    }
  }

  /**
   * Check inspections due
   */
  private async checkInspectionsDue() {
    const inspections = await this.databaseService.getInspections();
    const categories = await this.databaseService.getCategories();
    const today = new Date();

    for (const inspection of inspections) {
      const category = categories.find(c => c.id === inspection.categoryId);
      if (!category) continue;

      const nextInspectionDate = new Date(inspection.nextInspectionDate);
      const daysUntilDue = Math.ceil((nextInspectionDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

      // 7 days warning
      if (daysUntilDue === 7) {
        await this.databaseService.addNotification({
          type: 'reminder',
          title: t('reminders.inspectionDue'),
          message: `${category.name_vi} - ${t('reminders.inspectionDueIn')} 7 ${t('reminders.days')}`,
          module: 'inspections',
          resourceId: inspection.id,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }

      // Overdue
      if (daysUntilDue < 0) {
        await this.databaseService.addNotification({
          type: 'alert',
          title: t('reminders.inspectionOverdue'),
          message: `${category.name_vi} - ${t('reminders.overdueBy')} ${Math.abs(daysUntilDue)} ${t('reminders.days')}`,
          module: 'inspections',
          resourceId: inspection.id,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  /**
   * Check open incidents
   */
  private async checkIncidentsOpen() {
    const incidents = await this.databaseService.getIncidents();
    const openIncidents = incidents.filter(i => i.status === 'open');

    if (openIncidents.length > 5) {
      await this.databaseService.addNotification({
        type: 'warning',
        title: t('reminders.manyOpenIncidents'),
        message: `${t('reminders.youHave')} ${openIncidents.length} ${t('reminders.openIncidents')}`,
        module: 'incidents',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    // Check for high severity open incidents
    const criticalIncidents = openIncidents.filter(i => i.severity === 'critical' || i.severity === 'high');
    if (criticalIncidents.length > 0) {
      await this.databaseService.addNotification({
        type: 'alert',
        title: t('reminders.criticalIncidents'),
        message: `${t('reminders.youHave')} ${criticalIncidents.length} ${t('reminders.criticalOpenIncidents')}`,
        module: 'incidents',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  /**
   * Check high severity risks
   */
  private async checkRisksHighSeverity() {
    const risks = await this.databaseService.getRisks();
    const highRisks = risks.filter(r => r.riskLevel === 'high' || r.riskLevel === 'critical');

    if (highRisks.length > 0) {
      await this.databaseService.addNotification({
        type: 'alert',
        title: t('reminders.highRisks'),
        message: `${t('reminders.youHave')} ${highRisks.length} ${t('reminders.highRisksNeedControl')}`,
        module: 'risks',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  /**
   * Get pending reminders
   */
  async getPendingReminders() {
    return this.databaseService.getNotifications(true);
  }

  /**
   * Get all reminders
   */
  async getAllReminders() {
    return this.databaseService.getNotifications(false);
  }

  /**
   * Mark reminder as read
   */
  async markAsRead(id: string) {
    return this.databaseService.markNotificationAsRead(id);
  }

  /**
   * Delete reminder
   */
  async deleteReminder(id: string) {
    return this.databaseService.deleteNotification(id);
  }

  /**
   * Clear old reminders (older than 30 days)
   */
  async clearOldReminders() {
    const notifications = await this.databaseService.getNotifications(false);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    for (const notif of notifications) {
      if (new Date(notif.createdAt) < thirtyDaysAgo) {
        await this.databaseService.deleteNotification(notif.id!);
      }
    }
  }
}

/**
 * Singleton instance
 */
let remindersService: RemindersService | null = null;

export function getRemindersService(): RemindersService {
  if (!remindersService) {
    remindersService = new RemindersService();
  }
  return remindersService;
}
