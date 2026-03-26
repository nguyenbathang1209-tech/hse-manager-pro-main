import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  ArrowRight,
} from "lucide-react";

export default function DashboardWorking() {
  const [, setLocation] = useLocation();
  
  // Queries
  const { data: incidents } = trpc.incidents.list.useQuery();
  const { data: risks } = trpc.risks.list.useQuery();
  const { data: actions } = trpc.actions.list.useQuery();

  // Calculate statistics
  const stats = {
    totalIncidents: incidents?.length || 0,
    openIncidents: incidents?.filter((i: any) => i.status === "reported").length || 0,
    criticalIncidents: incidents?.filter((i: any) => i.severity === "critical").length || 0,
    highRiskItems: risks?.filter((r: any) => r.riskScore >= 12).length || 0,
    openActions: actions?.filter((a: any) => a.status === "open").length || 0,
    overdueActions: actions?.filter((a: any) => a.status === "overdue").length || 0,
  };

  // Recent incidents
  const recentIncidents = incidents?.slice(0, 5) || [];

  // High risk items
  const highRisks = risks?.filter((r: any) => r.riskScore >= 12).slice(0, 5) || [];

  // Alerts
  const alerts = [
    ...(stats.criticalIncidents > 0
      ? [
          {
            type: "critical",
            title: `${stats.criticalIncidents} Sự cố Mức độ Rất Cao`,
            description: "Cần hành động ngay lập tức",
            icon: AlertCircle,
            action: () => setLocation("/incidents"),
          },
        ]
      : []),
    ...(stats.highRiskItems > 0
      ? [
          {
            type: "high",
            title: `${stats.highRiskItems} Rủi ro Cao`,
            description: "Cần kiểm soát và giám sát",
            icon: AlertTriangle,
            action: () => setLocation("/risks"),
          },
        ]
      : []),
    ...(stats.overdueActions > 0
      ? [
          {
            type: "warning",
            title: `${stats.overdueActions} Hành động Quá Hạn`,
            description: "Cần xử lý sớm",
            icon: Clock,
            action: () => setLocation("/actions"),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Dashboard Giám Độc HSE</h1>
        <p className="text-gray-600 mt-1">Tổng quan về tình hình an toàn, sức khỏe và môi trường</p>
      </div>

      {/* Alerts Section */}
      {alerts.length > 0 && (
        <div className="space-y-3">
          {alerts.map((alert, idx) => {
            const Icon = alert.icon;
            const bgColor =
              alert.type === "critical"
                ? "bg-red-50 border-red-200"
                : alert.type === "high"
                ? "bg-amber-50 border-amber-200"
                : "bg-yellow-50 border-yellow-200";
            const textColor =
              alert.type === "critical"
                ? "text-red-800"
                : alert.type === "high"
                ? "text-amber-800"
                : "text-yellow-800";

            return (
              <div
                key={idx}
                className={`${bgColor} border rounded-lg p-4 flex items-start gap-4 cursor-pointer hover:shadow-md transition-shadow`}
                onClick={alert.action}
              >
                <Icon className={`w-6 h-6 ${textColor} flex-shrink-0 mt-0.5`} />
                <div className="flex-1">
                  <h3 className={`font-semibold ${textColor}`}>{alert.title}</h3>
                  <p className={`text-sm ${textColor} opacity-75`}>{alert.description}</p>
                </div>
                <ArrowRight className={`w-5 h-5 ${textColor} flex-shrink-0`} />
              </div>
            );
          })}
        </div>
      )}

      {/* Key Metrics - Clickable Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Incidents Card */}
        <Card
          className="cursor-pointer hover:shadow-lg transition-shadow hover:border-blue-500"
          onClick={() => setLocation("/incidents")}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              <span>Tổng Sự Cố</span>
              <AlertTriangle className="w-4 h-4 text-blue-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">{stats.totalIncidents}</div>
            <p className="text-xs text-gray-600">
              {stats.openIncidents} đang mở • {stats.criticalIncidents} rất cao
            </p>
            <div className="mt-3 flex items-center text-xs text-blue-600 font-medium">
              Xem chi tiết <ArrowRight className="w-3 h-3 ml-1" />
            </div>
          </CardContent>
        </Card>

        {/* Risks Card */}
        <Card
          className="cursor-pointer hover:shadow-lg transition-shadow hover:border-orange-500"
          onClick={() => setLocation("/risks")}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              <span>Đánh Giá Rủi Ro</span>
              <BarChart3 className="w-4 h-4 text-orange-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">{risks?.length || 0}</div>
            <p className="text-xs text-gray-600">
              {stats.highRiskItems} cao • {risks?.filter((r: any) => r.riskScore < 12).length || 0} thấp
            </p>
            <div className="mt-3 flex items-center text-xs text-orange-600 font-medium">
              Xem chi tiết <ArrowRight className="w-3 h-3 ml-1" />
            </div>
          </CardContent>
        </Card>

        {/* Actions Card */}
        <Card
          className="cursor-pointer hover:shadow-lg transition-shadow hover:border-green-500"
          onClick={() => setLocation("/actions")}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center justify-between">
              <span>Hành Động Khắc Phục</span>
              <CheckSquare className="w-4 h-4 text-green-600" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">{actions?.length || 0}</div>
            <p className="text-xs text-gray-600">
              {stats.openActions} mở • {stats.overdueActions} quá hạn
            </p>
            <div className="mt-3 flex items-center text-xs text-green-600 font-medium">
              Xem chi tiết <ArrowRight className="w-3 h-3 ml-1" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Incidents */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Sự Cố Gần Đây</h2>
          <button
            onClick={() => setLocation("/incidents")}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Xem tất cả →
          </button>
        </div>
        <div className="space-y-3">
          {recentIncidents.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-gray-500">
                Chưa có sự cố nào
              </CardContent>
            </Card>
          ) : (
            recentIncidents.map((incident: any) => (
              <Card
                key={incident.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setLocation("/incidents")}
              >
                <CardContent className="pt-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold">{incident.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{incident.description}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge
                          variant={
                            incident.severity === "critical"
                              ? "destructive"
                              : incident.severity === "high"
                              ? "secondary"
                              : "outline"
                          }
                        >
                          {incident.severity}
                        </Badge>
                        <Badge variant="outline">{incident.type}</Badge>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 mt-1" />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* High Risk Items */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Rủi Ro Cao</h2>
          <button
            onClick={() => setLocation("/risks")}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Xem tất cả →
          </button>
        </div>
        <div className="space-y-3">
          {highRisks.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-gray-500">
                Không có rủi ro cao
              </CardContent>
            </Card>
          ) : (
            highRisks.map((risk: any) => (
              <Card
                key={risk.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setLocation("/risks")}
              >
                <CardContent className="pt-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold">{risk.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{risk.description}</p>
                      <div className="flex gap-2 mt-2">
                        <Badge className="bg-red-100 text-red-700">
                          Điểm: {risk.riskScore}
                        </Badge>
                        <Badge variant="outline">
                          {risk.likelihood} × {risk.severity}
                        </Badge>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 mt-1" />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Open Actions */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Hành Động Đang Mở</h2>
          <button
            onClick={() => setLocation("/actions")}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            Xem tất cả →
          </button>
        </div>
        <div className="space-y-3">
          {actions?.filter((a: any) => a.status !== "closed").slice(0, 5).length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-gray-500">
                Không có hành động đang mở
              </CardContent>
            </Card>
          ) : (
            actions
              ?.filter((a: any) => a.status !== "closed")
              .slice(0, 5)
              .map((action: any) => (
                <Card
                  key={action.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => setLocation("/actions")}
                >
                  <CardContent className="pt-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold">{action.title}</h3>
                        {action.description && (
                          <p className="text-sm text-gray-600 mt-1">{action.description}</p>
                        )}
                        <div className="flex gap-2 mt-2">
                          <Badge
                            variant={
                              action.status === "overdue"
                                ? "destructive"
                                : action.status === "in_progress"
                                ? "secondary"
                                : "outline"
                            }
                          >
                            {action.status === "open"
                              ? "Mở"
                              : action.status === "in_progress"
                              ? "Đang Thực Hiện"
                              : action.status === "overdue"
                              ? "Quá Hạn"
                              : "Đã Đóng"}
                          </Badge>
                          <Badge variant="outline">
                            Hạn: {new Date(action.dueDate).toLocaleDateString("vi-VN")}
                          </Badge>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 mt-1" />
                    </div>
                  </CardContent>
                </Card>
              ))
          )}
        </div>
      </div>
    </div>
  );
}
