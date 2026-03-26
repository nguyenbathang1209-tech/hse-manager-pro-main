import React from 'react';
import { Header } from '@/components/Header';
import { StatCard } from '@/components/StatCard';
import { Badge } from '@/components/Badge';
import { trpc } from '@/lib/trpc';
import { useLocation } from 'wouter';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle,
  TrendingUp,
  Calendar,
  Users,
  Bell,
  Clock,
  AlertCircle,
  CheckSquare,
} from 'lucide-react';

export default function Dashboard() {
  const [, setLocation] = useLocation();

  // Fetch real data
  const { data: incidents } = trpc.incidents.list.useQuery({ limit: 50 });
  const { data: actions } = trpc.actions.list.useQuery({ limit: 50 });
  const { data: overdueActions } = trpc.actions.getOverdue.useQuery();
  const { data: risks } = trpc.risks.list.useQuery({ limit: 50 });

  // Calculate statistics
  const stats = {
    totalIncidents: incidents?.length || 0,
    openIncidents: incidents?.filter((i) => i.status !== 'closed').length || 0,
    criticalIncidents: incidents?.filter((i) => i.severity === 'critical').length || 0,
    highRiskItems: risks?.filter((r) => r.riskLevel === 'high' || r.riskLevel === 'very_high').length || 0,
    overdueActions: overdueActions?.length || 0,
  };

  // Recent open incidents
  const recentIncidents = incidents?.filter(i => i.status !== 'closed').slice(0, 5) || [];

  // High risks
  const highRisks = risks?.filter((r) => r.riskLevel === 'high' || r.riskLevel === 'very_high').slice(0, 5) || [];

  // Overdue actions (RED)
  const overdueList = overdueActions?.slice(0, 5) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="HSE Operation Center"
        description="Trung tâm điều hành An toàn, Sức khỏe và Môi trường"
      />

      <main className="p-8 max-w-7xl mx-auto">
        {/* CRITICAL ALERTS - OVERDUE ACTIONS */}
        {overdueList.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-red-600 mb-4 flex items-center gap-2">
              <AlertCircle className="w-6 h-6" />
              HÀNH ĐỘNG QUÁ HẠN ({overdueList.length})
            </h2>
            <div className="space-y-3">
              {overdueList.map((action) => (
                <div
                  key={action.id}
                  className="bg-red-50 border border-red-200 rounded-lg p-4 cursor-pointer hover:bg-red-100 transition-colors"
                  onClick={() => setLocation('/actions')}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-red-800">{action.title}</h3>
                      <p className="text-sm text-red-600">
                        Deadline: {new Date(action.dueDate).toLocaleDateString('vi-VN')}
                      </p>
                    </div>
                    <Badge variant="destructive">QUÁ HẠN</Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STATS CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Tổng Sự Cố"
            value={stats.totalIncidents}
            icon={AlertTriangle}
            trend={{ value: 12, isPositive: false }}
            onClick={() => setLocation('/incidents')}
            className="cursor-pointer hover:shadow-lg transition-shadow"
          />
          <StatCard
            title="Sự Cố Đang Mở"
            value={stats.openIncidents}
            icon={Clock}
            trend={{ value: -5, isPositive: true }}
            onClick={() => setLocation('/incidents')}
            className="cursor-pointer hover:shadow-lg transition-shadow"
          />
          <StatCard
            title="Rủi Ro Cao"
            value={stats.highRiskItems}
            icon={AlertCircle}
            trend={{ value: 8, isPositive: false }}
            onClick={() => setLocation('/risks')}
            className="cursor-pointer hover:shadow-lg transition-shadow"
          />
          <StatCard
            title="Hành Động Quá Hạn"
            value={stats.overdueActions}
            icon={Bell}
            trend={{ value: 15, isPositive: false }}
            color="red"
            onClick={() => setLocation('/actions')}
            className="cursor-pointer hover:shadow-lg transition-shadow"
          />
        </div>

        {/* MAIN CONTENT GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* OPEN INCIDENTS */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-500" />
              Sự Cố Đang Mở
            </h2>
            <div className="space-y-3">
              {recentIncidents.length > 0 ? recentIncidents.map((incident) => (
                <div
                  key={incident.id}
                  className="border rounded-lg p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setLocation('/incidents')}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">{incident.title}</h3>
                      <p className="text-sm text-gray-600">{incident.location}</p>
                    </div>
                    <Badge
                      variant={incident.severity === 'critical' ? 'destructive' : 'secondary'}
                    >
                      {incident.severity}
                    </Badge>
                  </div>
                </div>
              )) : (
                <p className="text-gray-500 text-center py-4">Không có sự cố đang mở</p>
              )}
            </div>
          </div>

          {/* HIGH RISKS */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              Rủi Ro Cao
            </h2>
            <div className="space-y-3">
              {highRisks.length > 0 ? highRisks.map((risk) => (
                <div
                  key={risk.id}
                  className="border rounded-lg p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => setLocation('/risks')}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">{risk.title}</h3>
                      <p className="text-sm text-gray-600">{risk.location}</p>
                    </div>
                    <Badge variant="destructive">
                      {risk.riskLevel}
                    </Badge>
                  </div>
                </div>
              )) : (
                <p className="text-gray-500 text-center py-4">Không có rủi ro cao</p>
              )}
            </div>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Hành Động Nhanh</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => setLocation('/incidents')}
              className="p-4 border rounded-lg hover:bg-gray-50 transition-colors text-center"
            >
              <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-orange-500" />
              <span className="text-sm font-medium">Báo Sự Cố</span>
            </button>
            <button
              onClick={() => setLocation('/actions')}
              className="p-4 border rounded-lg hover:bg-gray-50 transition-colors text-center"
            >
              <CheckSquare className="w-8 h-8 mx-auto mb-2 text-blue-500" />
              <span className="text-sm font-medium">Xem Hành Động</span>
            </button>
            <button
              onClick={() => setLocation('/risks')}
              className="p-4 border rounded-lg hover:bg-gray-50 transition-colors text-center"
            >
              <TrendingUp className="w-8 h-8 mx-auto mb-2 text-green-500" />
              <span className="text-sm font-medium">Quản Lý Rủi Ro</span>
            </button>
            <button
              onClick={() => setLocation('/daily-logs')}
              className="p-4 border rounded-lg hover:bg-gray-50 transition-colors text-center"
            >
              <Calendar className="w-8 h-8 mx-auto mb-2 text-purple-500" />
              <span className="text-sm font-medium">Nhật Ký Hàng Ngày</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Dashboard Giám Đốc HSE"
        description="Tổng quan về tình hình an toàn, sức khỏe và môi trường"
      />

      <main className="p-8 max-w-7xl mx-auto">
        {/* ALERTS SECTION */}
        {alerts.length > 0 && (
          <div className="mb-8 space-y-3">
            {alerts.map((alert, idx) => {
              const Icon = alert.icon;
              const bgColor = alert.type === 'critical' ? 'bg-red-50 border-red-200' :
                            alert.type === 'high' ? 'bg-amber-50 border-amber-200' :
                            'bg-yellow-50 border-yellow-200';
              const textColor = alert.type === 'critical' ? 'text-red-800' :
                              alert.type === 'high' ? 'text-amber-800' :
                              'text-yellow-800';
              
              return (
                <div key={idx} className={`${bgColor} border rounded-lg p-4 flex items-start gap-4`}>
                  <Icon className={`w-6 h-6 ${textColor} flex-shrink-0 mt-0.5`} />
                  <div className="flex-1">
                    <h3 className={`font-semibold ${textColor}`}>{alert.title}</h3>
                    <p className={`text-sm ${textColor} opacity-75`}>{alert.description}</p>
                  </div>
                  <button className={`px-3 py-1 rounded text-sm font-medium ${textColor} bg-white border border-current hover:bg-gray-50`}>
                    Xem Chi Tiết
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <StatCard
            title="Tổng Sự cố"
            value={stats.totalIncidents}
            icon={AlertTriangle}
            color="red"
            description={`${stats.openIncidents} đang mở, ${stats.criticalIncidents} mức độ rất cao`}
          />
          <StatCard
            title="Rủi ro Cao"
            value={stats.highRiskItems}
            icon={BarChart3}
            color="amber"
            description="Cần kiểm soát"
          />
          <StatCard
            title="Thanh tra Hoàn thành"
            value={stats.completedInspections}
            icon={CheckCircle}
            color="emerald"
            description={`${data.inspections.length} tổng cộng`}
          />
          <StatCard
            title="Đào tạo Chờ xử lý"
            value={stats.pendingTrainings}
            icon={Users}
            color="blue"
            description="Cần lên lịch"
          />
          <StatCard
            title="Ngân sách Sử dụng"
            value={`${stats.budgetUtilization}%`}
            icon={TrendingUp}
            color="purple"
            description={`${data.budget.items.reduce((sum, item) => sum + item.amount, 0).toLocaleString()} VND`}
          />
          <StatCard
            title="Tài liệu"
            value={data.documents.length}
            icon={Calendar}
            color="blue"
            description="Tài liệu HSE"
          />
        </div>

        {/* TODAY'S ACTIONS & RECENT INCIDENTS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Today's Actions */}
          <div className="lg:col-span-1 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <CheckSquare className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-gray-900">Hành Động Hôm Nay</h2>
            </div>
            <div className="space-y-3">
              {todayActions.map((action) => (
                <div key={action.id} className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{action.title}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge
                          variant={action.status === 'pending' ? 'warning' : 'info'}
                          size="sm"
                        >
                          {action.status === 'pending' ? 'Chờ xử lý' : 'Đang thực hiện'}
                        </Badge>
                        <Badge
                          variant={action.priority === 'high' ? 'danger' : 'warning'}
                          size="sm"
                        >
                          {action.priority === 'high' ? 'Cao' : 'Trung bình'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium">
              Xem Tất Cả Hành Động
            </button>
          </div>

          {/* Recent Incidents */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h2 className="text-lg font-bold text-gray-900">Sự cố Gần đây</h2>
            </div>
            <div className="space-y-3">
              {recentIncidents.length > 0 ? (
                recentIncidents.map((incident) => (
                  <div
                    key={incident.id}
                    className="flex items-start justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">{incident.id}</span>
                        <p className="text-sm text-gray-700">{incident.description}</p>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <Badge
                          variant={incident.status === 'open' ? 'danger' : 'success'}
                          size="sm"
                        >
                          {incident.status === 'open' ? 'Đang mở' : 'Đã đóng'}
                        </Badge>
                        <Badge
                          variant={incident.severity === 'critical' ? 'danger' : incident.severity === 'high' ? 'warning' : 'info'}
                          size="sm"
                        >
                          {incident.severity}
                        </Badge>
                        <span className="text-xs text-gray-500">{incident.date}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">Không có sự cố gần đây</p>
              )}
            </div>
            <button className="w-full mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium">
              Xem Tất Cả Sự cố
            </button>
          </div>
        </div>

        {/* HIGH RISKS & STATISTICS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* High Risks */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-amber-600" />
              <h2 className="text-lg font-bold text-gray-900">Rủi ro Cao</h2>
            </div>
            <div className="space-y-3">
              {highRisks.length > 0 ? (
                highRisks.map((risk) => (
                  <div key={risk.id} className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{risk.id}</p>
                        <p className="text-sm text-gray-700 mt-1">{risk.hazard}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge
                            variant={risk.levelLabel === 'critical' ? 'danger' : 'warning'}
                            size="sm"
                          >
                            {risk.levelLabel}
                          </Badge>
                          <Badge
                            variant={risk.status === 'open' ? 'warning' : 'success'}
                            size="sm"
                          >
                            {risk.status === 'open' ? 'Mở' : 'Đã xử lý'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">Không có rủi ro cao</p>
              )}
            </div>
            <button className="w-full mt-4 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors text-sm font-medium">
              Xem Tất Cả Rủi ro
            </button>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Thống Kê Nhanh</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Tỷ lệ Sự cố Hôm Nay</span>
                <span className="text-lg font-bold text-red-600">{stats.openIncidents}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Rủi ro Chưa Kiểm Soát</span>
                <span className="text-lg font-bold text-amber-600">{stats.highRiskItems}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Thanh tra Tuần Này</span>
                <span className="text-lg font-bold text-emerald-600">{stats.completedInspections}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Đào tạo Cần Lên Lịch</span>
                <span className="text-lg font-bold text-blue-600">{stats.pendingTrainings}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-gray-700">Ngân sách Sử dụng</span>
                <span className="text-lg font-bold text-purple-600">{stats.budgetUtilization}%</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
