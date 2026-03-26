import React, { useState, useMemo } from 'react';
import { Header } from '@/components/Header';
import { Badge } from '@/components/Badge';
import { Download, Filter, RotateCcw } from 'lucide-react';
import { getAuditTrailService } from '@/lib/auditTrail';

export default function AuditTrail() {
  const auditService = getAuditTrailService();
  const [logs, setLogs] = useState(auditService.getAllLogs());
  const [filterAction, setFilterAction] = useState<string>('all');
  const [filterResource, setFilterResource] = useState<string>('all');
  const [filterUser, setFilterUser] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const stats = useMemo(() => auditService.getStatistics(), []);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      if (filterAction !== 'all' && log.action !== filterAction) return false;
      if (filterResource !== 'all' && log.resource !== filterResource) return false;
      if (filterUser !== 'all' && log.userId !== filterUser) return false;
      if (filterStatus !== 'all' && log.status !== filterStatus) return false;
      return true;
    });
  }, [logs, filterAction, filterResource, filterUser, filterStatus]);

  const handleExport = () => {
    const csv = auditService.exportToCSV(filteredLogs);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-trail-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const handleClear = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa tất cả log?')) {
      auditService.clearAll();
      setLogs([]);
    }
  };

  const handleReset = () => {
    setFilterAction('all');
    setFilterResource('all');
    setFilterUser('all');
    setFilterStatus('all');
  };

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      create: 'Tạo',
      update: 'Cập nhật',
      delete: 'Xóa',
      view: 'Xem',
      export: 'Xuất',
      login: 'Đăng nhập',
      logout: 'Đăng xuất',
    };
    return labels[action] || action;
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'create':
        return 'success';
      case 'update':
        return 'info';
      case 'delete':
        return 'danger';
      case 'view':
        return 'neutral';
      case 'export':
        return 'info';
      case 'login':
        return 'success';
      case 'logout':
        return 'warning';
      default:
        return 'neutral';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Audit Trail - Lịch Sử Thao Tác"
        description="Theo dõi tất cả thao tác trong hệ thống: Ai, làm gì, lúc nào, dữ liệu cũ/mới"
      />

      <main className="p-8 max-w-7xl mx-auto">
        {/* Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Tổng Log</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalLogs}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Thành Công</p>
            <p className="text-2xl font-bold text-emerald-600">{stats.successCount}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Thất Bại</p>
            <p className="text-2xl font-bold text-red-600">{stats.failedCount}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Tỷ Lệ Thành Công</p>
            <p className="text-2xl font-bold text-blue-600">
              {stats.totalLogs > 0 ? Math.round((stats.successCount / stats.totalLogs) * 100) : 0}%
            </p>
          </div>
        </div>

        {/* Filters & Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Bộ Lọc
            </h2>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Đặt Lại
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hành Động</label>
              <select
                value={filterAction}
                onChange={(e) => setFilterAction(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="all">Tất cả</option>
                <option value="create">Tạo</option>
                <option value="update">Cập nhật</option>
                <option value="delete">Xóa</option>
                <option value="view">Xem</option>
                <option value="export">Xuất</option>
                <option value="login">Đăng nhập</option>
                <option value="logout">Đăng xuất</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Resource</label>
              <select
                value={filterResource}
                onChange={(e) => setFilterResource(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="all">Tất cả</option>
                {Object.keys(stats.byResource).map(resource => (
                  <option key={resource} value={resource}>{resource}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Người Dùng</label>
              <select
                value={filterUser}
                onChange={(e) => setFilterUser(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="all">Tất cả</option>
                {Object.keys(stats.byUser).map(user => (
                  <option key={user} value={user}>{user}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Trạng Thái</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="all">Tất cả</option>
                <option value="success">Thành Công</option>
                <option value="failed">Thất Bại</option>
              </select>
            </div>
          </div>

          {/* Export & Clear Buttons */}
          <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              Xuất CSV
            </button>
            <button
              onClick={handleClear}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
            >
              Xóa Tất Cả
            </button>
          </div>
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Thời Gian</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Người Dùng</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Hành Động</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Resource</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Trạng Thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLogs.length > 0 ? (
                  filteredLogs.slice().reverse().map(log => (
                    <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div>
                          {new Date(log.timestamp).toLocaleDateString('vi-VN')}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(log.timestamp).toLocaleTimeString('vi-VN')}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="font-medium text-gray-900">{log.userName}</div>
                        <div className="text-xs text-gray-500">{log.userRole}</div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge
                          variant={getActionColor(log.action) as any}
                          size="sm"
                        >
                          {getActionLabel(log.action)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        <div>{log.resource}</div>
                        <div className="text-xs text-gray-500">{log.resourceName}</div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge
                          variant={log.status === 'success' ? 'success' : 'danger'}
                          size="sm"
                        >
                          {log.status === 'success' ? 'Thành Công' : 'Thất Bại'}
                        </Badge>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                      Không có log nào
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
