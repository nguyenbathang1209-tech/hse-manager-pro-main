/**
 * i18n Module - Internationalization for HSE Manager Pro
 * Support: Vietnamese (VI), English (EN), Chinese Simplified (ZH)
 */

export type Language = 'vi' | 'en' | 'zh';

export const languageFlags: Record<Language, string> = {
  vi: '🇻🇳',
  en: '🇬🇧',
  zh: '🇨🇳'
};

export const languageNames: Record<Language, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
  zh: '中文'
};

let currentLanguage: Language = 'vi';

export function setLanguage(lang: Language) {
  currentLanguage = lang;
  if (typeof window !== 'undefined') localStorage.setItem('language', lang);
}

export function getCurrentLanguage(): Language {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('language') as Language;
    if (stored && ['vi', 'en', 'zh'].includes(stored)) {
      currentLanguage = stored;
    }
  }
  return currentLanguage;
}

export function t(key: string): string {
  const lang = getCurrentLanguage();
  return translations[lang]?.[key] || key;
}

export const translations: Record<Language, Record<string, string>> = {
  vi: {
    // Navigation
    'nav.dashboard': 'Bảng Điều Khiển',
    'nav.categories': '42 Hạng Mục HSE',
    'nav.incidents': 'Sự cố & Tai nạn',
    'nav.risks': 'Đánh giá Rủi ro',
    'nav.actions': 'Quản Lý Hành Động',
    'nav.sop': 'SOP & Quy trình',
    'nav.reports': 'Báo cáo HSE',
    'nav.documents': 'Tài liệu HSE',
    'nav.compliance': 'Tuân thủ ISO',
    'nav.legal': 'Pháp luật',
    'nav.budget': 'Ngân sách HSE',
    'nav.inspections': 'Thanh tra',
    'nav.training': 'Đào tạo',
    'nav.audit': 'Audit Trail',
    'nav.settings': 'Cài đặt',

    // Common
    'common.add': 'Thêm mới',
    'common.edit': 'Chỉnh sửa',
    'common.delete': 'Xóa',
    'common.save': 'Lưu',
    'common.cancel': 'Hủy',
    'common.search': 'Tìm kiếm',
    'common.filter': 'Lọc',
    'common.export': 'Xuất',
    'common.import': 'Nhập',
    'common.close': 'Đóng',
    'common.back': 'Quay lại',
    'common.next': 'Tiếp theo',
    'common.previous': 'Trước đó',
    'common.yes': 'Có',
    'common.no': 'Không',
    'common.confirm': 'Xác nhận',
    'common.loading': 'Đang tải...',
    'common.error': 'Lỗi',
    'common.success': 'Thành công',
    'common.warning': 'Cảnh báo',
    'common.info': 'Thông tin',

    // Dashboard
    'dashboard.title': 'Dashboard Giám Độc HSE',
    'dashboard.subtitle': 'Tổng quan tình hình an toàn, sức khỏe và môi trường',
    'dashboard.alerts': 'Cảnh báo',
    'dashboard.todayActions': 'Việc cần làm hôm nay',
    'dashboard.recentIncidents': 'Sự cố gần đây',
    'dashboard.highRisks': 'Rủi ro cao',
    'dashboard.stats': 'Thống kê nhanh',

    // Categories
    'categories.title': 'Quản Lý 42 Hạng Mục HSE',
    'categories.subtitle': 'Quản lý toàn bộ 42 hạng mục HSE theo tiêu chuẩn quốc tế',
    'categories.addNew': 'Thêm Hạng Mục Mới',
    'categories.editCategory': 'Chỉnh Sửa Hạng Mục',
    'categories.categoryCode': 'Mã hạng mục',
    'categories.categoryName': 'Tên hạng mục',
    'categories.nameVi': 'Tên (Tiếng Việt)',
    'categories.nameEn': 'Tên (English)',
    'categories.nameZh': 'Tên (中文)',
    'categories.shortName': 'Tên ngắn',
    'categories.group': 'Nhóm',
    'categories.description': 'Mô tả',
    'categories.responsible': 'Người phụ trách',
    'categories.frequency': 'Tần suất kiểm tra',
    'categories.status': 'Trạng thái',
    'categories.complianceScore': 'Điểm tuân thủ',
    'categories.active': 'Hoạt động',
    'categories.inactive': 'Không hoạt động',
    'categories.daily': 'Hàng ngày',
    'categories.weekly': 'Hàng tuần',
    'categories.monthly': 'Hàng tháng',
    'categories.quarterly': 'Hàng quý',
    'categories.yearly': 'Hàng năm',
    'categories.environment': 'Môi trường',
    'categories.health': 'Sức khỏe',
    'categories.safety': 'An toàn',
    'categories.emergency': 'PCCC & Ứng phó',
    'categories.general': 'Chung',
    'categories.totalCategories': 'Tổng Hạng Mục',
    'categories.compliant': 'Tuân Thủ',
    'categories.warning': 'Cảnh Báo',
    'categories.nonCompliant': 'Không Tuân Thủ',
    'categories.viewDetails': 'Xem Chi Tiết',
    'categories.deleteConfirm': 'Bạn chắc chắn muốn xóa hạng mục này?',
    'categories.deleteError': 'Không thể xóa. Có {count} bản ghi liên quan',
    'categories.deleteSuccess': 'Xóa hạng mục thành công',
    'categories.saveSuccess': 'Lưu hạng mục thành công',
    'categories.validationError': 'Vui lòng điền đầy đủ thông tin bắt buộc',

    // Incidents
    'incidents.title': 'Quản Lý Sự Cố & Tai Nạn',
    'incidents.addIncident': 'Báo Cáo Sự Cố',
    'incidents.incidentType': 'Loại sự cố',
    'incidents.location': 'Khu vực',
    'incidents.date': 'Ngày giờ',
    'incidents.severity': 'Mức độ',
    'incidents.description': 'Mô tả chi tiết',
    'incidents.reporter': 'Người báo cáo',
    'incidents.status': 'Trạng thái',
    'incidents.openStatus': 'Đang mở',
    'incidents.investigatingStatus': 'Đang điều tra',
    'incidents.closedStatus': 'Đã đóng',
    'incidents.critical': 'Rất cao',
    'incidents.high': 'Cao',
    'incidents.medium': 'Trung bình',
    'incidents.low': 'Thấp',

    // Risks
    'risks.title': 'Đánh Giá Rủi Ro',
    'risks.addRisk': 'Thêm Rủi Ro',
    'risks.hazard': 'Nguy hiểm',
    'risks.likelihood': 'Khả năng xảy ra',
    'risks.consequence': 'Hậu quả',
    'risks.riskLevel': 'Mức độ rủi ro',
    'risks.control': 'Biện pháp kiểm soát',
    'risks.residualRisk': 'Rủi ro còn lại',

    // Training
    'training.title': 'Quản Lý Đào Tạo',
    'training.addTraining': 'Thêm Khóa Đào Tạo',
    'training.trainingName': 'Tên khóa đào tạo',
    'training.group': 'Nhóm đào tạo',
    'training.expiryDate': 'Ngày hết hạn',
    'training.employee': 'Nhân viên',
    'training.status': 'Trạng thái',
    'training.expired': 'Hết hạn',
    'training.expiringSoon': 'Sắp hết hạn',
    'training.valid': 'Còn hiệu lực',

    // Inspections
    'inspections.title': 'Quản Lý Thanh Tra',
    'inspections.addInspection': 'Thêm Thanh Tra',
    'inspections.inspectionDate': 'Ngày thanh tra',
    'inspections.inspector': 'Người thanh tra',
    'inspections.findings': 'Phát hiện',
    'inspections.recommendations': 'Khuyến nghị',
    'inspections.passed': 'Đạt',
    'inspections.failed': 'Không đạt',
    'inspections.partial': 'Một phần',

    // Reports
    'reports.title': 'Báo Cáo HSE',
    'reports.generateReport': 'Tạo Báo Cáo',
    'reports.reportType': 'Loại báo cáo',
    'reports.dateRange': 'Khoảng thời gian',
    'reports.export': 'Xuất báo cáo',

    // Legal
    'legal.title': 'Quản Lý Pháp Luật',
    'legal.regulation': 'Quy định',
    'legal.effectiveDate': 'Ngày hiệu lực',
    'legal.expiryDate': 'Ngày hết hạn',
    'legal.status': 'Trạng thái',
    'legal.compliant': 'Tuân thủ',
    'legal.nonCompliant': 'Không tuân thủ',

    // Budget
    'budget.title': 'Quản Lý Ngân Sách HSE',
    'budget.totalBudget': 'Tổng ngân sách',
    'budget.spent': 'Đã chi',
    'budget.remaining': 'Còn lại',
    'budget.percentage': 'Tỷ lệ sử dụng',

    // Settings
    'settings.title': 'Cài Đặt',
    'settings.companyName': 'Tên công ty',
    'settings.companyInfo': 'Thông tin công ty',
    'settings.language': 'Ngôn ngữ',
    'settings.theme': 'Giao diện',
    'settings.notifications': 'Thông báo',
    'settings.users': 'Người dùng',
    'settings.roles': 'Vai trò',
    'settings.permissions': 'Quyền hạn',

    // Audit Trail
    'audit.title': 'Audit Trail',
    'audit.user': 'Người dùng',
    'audit.action': 'Hành động',
    'audit.timestamp': 'Thời gian',
    'audit.details': 'Chi tiết',
    'audit.oldValue': 'Giá trị cũ',
    'audit.newValue': 'Giá trị mới',
  },

  en: {
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.categories': '42 HSE Categories',
    'nav.incidents': 'Incidents & Accidents',
    'nav.risks': 'Risk Assessment',
    'nav.actions': 'Action Management',
    'nav.sop': 'SOP & Procedures',
    'nav.reports': 'HSE Reports',
    'nav.documents': 'HSE Documents',
    'nav.compliance': 'ISO Compliance',
    'nav.legal': 'Legal & Regulations',
    'nav.budget': 'HSE Budget',
    'nav.inspections': 'Inspections',
    'nav.training': 'Training',
    'nav.audit': 'Audit Trail',
    'nav.settings': 'Settings',

    // Common
    'common.add': 'Add New',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.export': 'Export',
    'common.import': 'Import',
    'common.close': 'Close',
    'common.back': 'Back',
    'common.next': 'Next',
    'common.previous': 'Previous',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.confirm': 'Confirm',
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.warning': 'Warning',
    'common.info': 'Information',

    // Dashboard
    'dashboard.title': 'HSE Director Dashboard',
    'dashboard.subtitle': 'Overview of safety, health, and environmental status',
    'dashboard.alerts': 'Alerts',
    'dashboard.todayActions': 'Today\'s Actions',
    'dashboard.recentIncidents': 'Recent Incidents',
    'dashboard.highRisks': 'High Risks',
    'dashboard.stats': 'Quick Stats',

    // Categories
    'categories.title': 'HSE Categories Manager',
    'categories.subtitle': 'Manage all 42 HSE categories according to international standards',
    'categories.addNew': 'Add New Category',
    'categories.editCategory': 'Edit Category',
    'categories.categoryCode': 'Category Code',
    'categories.categoryName': 'Category Name',
    'categories.nameVi': 'Name (Vietnamese)',
    'categories.nameEn': 'Name (English)',
    'categories.nameZh': 'Name (Chinese)',
    'categories.shortName': 'Short Name',
    'categories.group': 'Group',
    'categories.description': 'Description',
    'categories.responsible': 'Responsible Person',
    'categories.frequency': 'Inspection Frequency',
    'categories.status': 'Status',
    'categories.complianceScore': 'Compliance Score',
    'categories.active': 'Active',
    'categories.inactive': 'Inactive',
    'categories.daily': 'Daily',
    'categories.weekly': 'Weekly',
    'categories.monthly': 'Monthly',
    'categories.quarterly': 'Quarterly',
    'categories.yearly': 'Yearly',
    'categories.environment': 'Environment',
    'categories.health': 'Health',
    'categories.safety': 'Safety',
    'categories.emergency': 'Fire & Emergency',
    'categories.general': 'General',
    'categories.totalCategories': 'Total Categories',
    'categories.compliant': 'Compliant',
    'categories.warning': 'Warning',
    'categories.nonCompliant': 'Non-Compliant',
    'categories.viewDetails': 'View Details',
    'categories.deleteConfirm': 'Are you sure you want to delete this category?',
    'categories.deleteError': 'Cannot delete. There are {count} related records',
    'categories.deleteSuccess': 'Category deleted successfully',
    'categories.saveSuccess': 'Category saved successfully',
    'categories.validationError': 'Please fill in all required fields',

    // Incidents
    'incidents.title': 'Incident & Accident Management',
    'incidents.addIncident': 'Report Incident',
    'incidents.incidentType': 'Incident Type',
    'incidents.location': 'Location',
    'incidents.date': 'Date & Time',
    'incidents.severity': 'Severity',
    'incidents.description': 'Detailed Description',
    'incidents.reporter': 'Reporter',
    'incidents.status': 'Status',
    'incidents.openStatus': 'Open',
    'incidents.investigatingStatus': 'Investigating',
    'incidents.closedStatus': 'Closed',
    'incidents.critical': 'Critical',
    'incidents.high': 'High',
    'incidents.medium': 'Medium',
    'incidents.low': 'Low',

    // Risks
    'risks.title': 'Risk Assessment',
    'risks.addRisk': 'Add Risk',
    'risks.hazard': 'Hazard',
    'risks.likelihood': 'Likelihood',
    'risks.consequence': 'Consequence',
    'risks.riskLevel': 'Risk Level',
    'risks.control': 'Control Measures',
    'risks.residualRisk': 'Residual Risk',

    // Training
    'training.title': 'Training Management',
    'training.addTraining': 'Add Training Course',
    'training.trainingName': 'Training Name',
    'training.group': 'Training Group',
    'training.expiryDate': 'Expiry Date',
    'training.employee': 'Employee',
    'training.status': 'Status',
    'training.expired': 'Expired',
    'training.expiringSoon': 'Expiring Soon',
    'training.valid': 'Valid',

    // Inspections
    'inspections.title': 'Inspection Management',
    'inspections.addInspection': 'Add Inspection',
    'inspections.inspectionDate': 'Inspection Date',
    'inspections.inspector': 'Inspector',
    'inspections.findings': 'Findings',
    'inspections.recommendations': 'Recommendations',
    'inspections.passed': 'Passed',
    'inspections.failed': 'Failed',
    'inspections.partial': 'Partial',

    // Reports
    'reports.title': 'HSE Reports',
    'reports.generateReport': 'Generate Report',
    'reports.reportType': 'Report Type',
    'reports.dateRange': 'Date Range',
    'reports.export': 'Export Report',

    // Legal
    'legal.title': 'Legal & Regulations',
    'legal.regulation': 'Regulation',
    'legal.effectiveDate': 'Effective Date',
    'legal.expiryDate': 'Expiry Date',
    'legal.status': 'Status',
    'legal.compliant': 'Compliant',
    'legal.nonCompliant': 'Non-Compliant',

    // Budget
    'budget.title': 'HSE Budget Management',
    'budget.totalBudget': 'Total Budget',
    'budget.spent': 'Spent',
    'budget.remaining': 'Remaining',
    'budget.percentage': 'Usage Percentage',

    // Settings
    'settings.title': 'Settings',
    'settings.companyName': 'Company Name',
    'settings.companyInfo': 'Company Information',
    'settings.language': 'Language',
    'settings.theme': 'Theme',
    'settings.notifications': 'Notifications',
    'settings.users': 'Users',
    'settings.roles': 'Roles',
    'settings.permissions': 'Permissions',

    // Audit Trail
    'audit.title': 'Audit Trail',
    'audit.user': 'User',
    'audit.action': 'Action',
    'audit.timestamp': 'Timestamp',
    'audit.details': 'Details',
    'audit.oldValue': 'Old Value',
    'audit.newValue': 'New Value',
  },

  zh: {
    // Navigation
    'nav.dashboard': '仪表板',
    'nav.categories': '42个HSE类别',
    'nav.incidents': '事故与意外',
    'nav.risks': '风险评估',
    'nav.actions': '行动管理',
    'nav.sop': '标准操作程序',
    'nav.reports': 'HSE报告',
    'nav.documents': 'HSE文件',
    'nav.compliance': 'ISO合规',
    'nav.legal': '法律法规',
    'nav.budget': 'HSE预算',
    'nav.inspections': '检查',
    'nav.training': '培训',
    'nav.audit': '审计跟踪',
    'nav.settings': '设置',

    // Common
    'common.add': '添加',
    'common.edit': '编辑',
    'common.delete': '删除',
    'common.save': '保存',
    'common.cancel': '取消',
    'common.search': '搜索',
    'common.filter': '筛选',
    'common.export': '导出',
    'common.import': '导入',
    'common.close': '关闭',
    'common.back': '返回',
    'common.next': '下一个',
    'common.previous': '上一个',
    'common.yes': '是',
    'common.no': '否',
    'common.confirm': '确认',
    'common.loading': '加载中...',
    'common.error': '错误',
    'common.success': '成功',
    'common.warning': '警告',
    'common.info': '信息',

    // Dashboard
    'dashboard.title': 'HSE主任仪表板',
    'dashboard.subtitle': '安全、健康和环境状况概览',
    'dashboard.alerts': '警报',
    'dashboard.todayActions': '今日行动',
    'dashboard.recentIncidents': '最近事故',
    'dashboard.highRisks': '高风险',
    'dashboard.stats': '快速统计',

    // Categories
    'categories.title': 'HSE类别管理',
    'categories.subtitle': '根据国际标准管理所有42个HSE类别',
    'categories.addNew': '添加新类别',
    'categories.editCategory': '编辑类别',
    'categories.categoryCode': '类别代码',
    'categories.categoryName': '类别名称',
    'categories.nameVi': '名称（越南语）',
    'categories.nameEn': '名称（英文）',
    'categories.nameZh': '名称（中文）',
    'categories.shortName': '简称',
    'categories.group': '组别',
    'categories.description': '描述',
    'categories.responsible': '责任人',
    'categories.frequency': '检查频率',
    'categories.status': '状态',
    'categories.complianceScore': '合规分数',
    'categories.active': '活跃',
    'categories.inactive': '非活跃',
    'categories.daily': '每日',
    'categories.weekly': '每周',
    'categories.monthly': '每月',
    'categories.quarterly': '每季度',
    'categories.yearly': '每年',
    'categories.environment': '环境',
    'categories.health': '健康',
    'categories.safety': '安全',
    'categories.emergency': '消防与应急',
    'categories.general': '常规',
    'categories.totalCategories': '总类别数',
    'categories.compliant': '合规',
    'categories.warning': '警告',
    'categories.nonCompliant': '不合规',
    'categories.viewDetails': '查看详情',
    'categories.deleteConfirm': '确定要删除此类别吗？',
    'categories.deleteError': '无法删除。有{count}条相关记录',
    'categories.deleteSuccess': '类别删除成功',
    'categories.saveSuccess': '类别保存成功',
    'categories.validationError': '请填写所有必填字段',

    // Incidents
    'incidents.title': '事故与意外管理',
    'incidents.addIncident': '报告事故',
    'incidents.incidentType': '事故类型',
    'incidents.location': '地点',
    'incidents.date': '日期和时间',
    'incidents.severity': '严重程度',
    'incidents.description': '详细描述',
    'incidents.reporter': '报告人',
    'incidents.status': '状态',
    'incidents.openStatus': '开放',
    'incidents.investigatingStatus': '调查中',
    'incidents.closedStatus': '已关闭',
    'incidents.critical': '严重',
    'incidents.high': '高',
    'incidents.medium': '中',
    'incidents.low': '低',

    // Risks
    'risks.title': '风险评估',
    'risks.addRisk': '添加风险',
    'risks.hazard': '危险',
    'risks.likelihood': '可能性',
    'risks.consequence': '后果',
    'risks.riskLevel': '风险等级',
    'risks.control': '控制措施',
    'risks.residualRisk': '残余风险',

    // Training
    'training.title': '培训管理',
    'training.addTraining': '添加培训课程',
    'training.trainingName': '培训名称',
    'training.group': '培训组',
    'training.expiryDate': '过期日期',
    'training.employee': '员工',
    'training.status': '状态',
    'training.expired': '已过期',
    'training.expiringSoon': '即将过期',
    'training.valid': '有效',

    // Inspections
    'inspections.title': '检查管理',
    'inspections.addInspection': '添加检查',
    'inspections.inspectionDate': '检查日期',
    'inspections.inspector': '检查员',
    'inspections.findings': '发现',
    'inspections.recommendations': '建议',
    'inspections.passed': '通过',
    'inspections.failed': '失败',
    'inspections.partial': '部分',

    // Reports
    'reports.title': 'HSE报告',
    'reports.generateReport': '生成报告',
    'reports.reportType': '报告类型',
    'reports.dateRange': '日期范围',
    'reports.export': '导出报告',

    // Legal
    'legal.title': '法律法规',
    'legal.regulation': '法规',
    'legal.effectiveDate': '生效日期',
    'legal.expiryDate': '过期日期',
    'legal.status': '状态',
    'legal.compliant': '合规',
    'legal.nonCompliant': '不合规',

    // Budget
    'budget.title': 'HSE预算管理',
    'budget.totalBudget': '总预算',
    'budget.spent': '已支出',
    'budget.remaining': '剩余',
    'budget.percentage': '使用百分比',

    // Settings
    'settings.title': '设置',
    'settings.companyName': '公司名称',
    'settings.companyInfo': '公司信息',
    'settings.language': '语言',
    'settings.theme': '主题',
    'settings.notifications': '通知',
    'settings.users': '用户',
    'settings.roles': '角色',
    'settings.permissions': '权限',

    // Audit Trail
    'audit.title': '审计跟踪',
    'audit.user': '用户',
    'audit.action': '操作',
    'audit.timestamp': '时间戳',
    'audit.details': '详情',
    'audit.oldValue': '旧值',
    'audit.newValue': '新值',
  },
};

/**
 * i18n Context & Hook
 */
let currentLanguage: Language = 'vi';

export function getCurrentLanguage(): Language {
  const stored = localStorage.getItem('hse_language') as Language;
  if (stored && ['vi', 'en', 'zh'].includes(stored)) {
    currentLanguage = stored;
  }
  return currentLanguage;
}

export function setLanguage(lang: Language): void {
  if (['vi', 'en', 'zh'].includes(lang)) {
    currentLanguage = lang;
    localStorage.setItem('hse_language', lang);
  }
}

export function t(key: string, replacements?: Record<string, string>): string {
  const lang = getCurrentLanguage();
  let text = translations[lang][key] || translations['vi'][key] || key;

  // Replace placeholders
  if (replacements) {
    Object.entries(replacements).forEach(([placeholder, value]) => {
      text = text.replace(`{${placeholder}}`, value);
    });
  }

  return text;
}

export const languageFlags: Record<Language, string> = {
  vi: '🇻🇳',
  en: '🇬🇧',
  zh: '🇨🇳',
};

export const languageNames: Record<Language, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
  zh: '中文',
};
