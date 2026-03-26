import React from 'react';
import { Header } from '@/components/Header';
import { useData } from '@/contexts/DataContext';
import { Download, FileText, BarChart3 } from 'lucide-react';

export default function Reports() {
  const { data } = useData();

  // Calculate report data
  const reportData = {
    totalIncidents: data.incidents.length,
    openIncidents: data.incidents.filter((i) => i.status === 'open').length,
    closedIncidents: data.incidents.filter((i) => i.status === 'closed').length,
    highSeverityIncidents: data.incidents.filter((i) => i.severity === 'high' || i.severity === 'critical').length,
    totalRisks: data.risks.length,
    highRisks: data.risks.filter((r) => r.levelLabel === 'high' || r.levelLabel === 'critical').length,
    completedInspections: data.inspections.filter((i) => i.status === 'completed').length,
    totalInspections: data.inspections.length,
    completedTrainings: data.training.filter((t) => t.status === 'completed').length,
    totalTrainings: data.training.length,
  };

  const reports = [
    {
      id: 'RPT001',
      name: 'Báo cáo Sự cố Hàng tháng',
      description: 'Tóm tắt tất cả sự cố, tai nạn và near miss trong tháng',
      date: new Date().toLocaleDateString('vi-VN'),
      type: 'monthly',
    },
    {
      id: 'RPT002',
      name: 'Báo cáo Rủi ro Quý',
      description: 'Đánh giá và phân tích rủi ro theo quý',
      date: new Date().toLocaleDateString('vi-VN'),
      type: 'quarterly',
    },
    {
      id: 'RPT003',
      name: 'Báo cáo Tuân thủ ISO',
      description: 'Kiểm tra tuân thủ tiêu chuẩn ISO 45001 và ISO 14001',
      date: new Date().toLocaleDateString('vi-VN'),
      type: 'compliance',
    },
    {
      id: 'RPT004',
      name: 'Báo cáo Thanh tra Năm',
      description: 'Tổng hợp kết quả thanh tra trong năm',
      date: new Date().toLocaleDateString('vi-VN'),
      type: 'annual',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Báo cáo HSE"
        description="Xem và tải xuống các báo cáo phân tích HSE"
      />

      <main className="p-8 max-w-7xl mx-auto">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Sự cố Tháng này</p>
            <p className="text-3xl font-bold text-gray-900">{reportData.totalIncidents}</p>
            <p className="text-xs text-gray-600 mt-2">
              {reportData.openIncidents} đang mở, {reportData.closedIncidents} đã đóng
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Rủi ro Cao</p>
            <p className="text-3xl font-bold text-red-600">{reportData.highRisks}</p>
            <p className="text-xs text-gray-600 mt-2">Trong {reportData.totalRisks} rủi ro</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Thanh tra</p>
            <p className="text-3xl font-bold text-emerald-600">{reportData.completedInspections}</p>
            <p className="text-xs text-gray-600 mt-2">Hoàn thành / {reportData.totalInspections}</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Đào tạo</p>
            <p className="text-3xl font-bold text-blue-600">{reportData.completedTrainings}</p>
            <p className="text-xs text-gray-600 mt-2">Hoàn thành / {reportData.totalTrainings}</p>
          </div>
        </div>

        {/* Available Reports */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Báo cáo Có sẵn</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reports.map((report) => (
              <div
                key={report.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="p-2 bg-blue-50 rounded-lg">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900">{report.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{report.description}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                  <p className="text-xs text-gray-600">{report.date}</p>
                  <button className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100 transition-colors text-sm font-medium">
                    <Download className="w-4 h-4" />
                    Tải xuống
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Report Statistics */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-6">Thống kê Báo cáo</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Incident Statistics */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Sự cố Theo Mức độ</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Rất cao</span>
                  <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-red-600 h-2 rounded-full"
                      style={{
                        width: `${
                          (data.incidents.filter((i) => i.severity === 'critical').length /
                            Math.max(data.incidents.length, 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {data.incidents.filter((i) => i.severity === 'critical').length}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Cao</span>
                  <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-600 h-2 rounded-full"
                      style={{
                        width: `${
                          (data.incidents.filter((i) => i.severity === 'high').length /
                            Math.max(data.incidents.length, 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {data.incidents.filter((i) => i.severity === 'high').length}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Trung bình</span>
                  <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-amber-600 h-2 rounded-full"
                      style={{
                        width: `${
                          (data.incidents.filter((i) => i.severity === 'medium').length /
                            Math.max(data.incidents.length, 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {data.incidents.filter((i) => i.severity === 'medium').length}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Thấp</span>
                  <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-emerald-600 h-2 rounded-full"
                      style={{
                        width: `${
                          (data.incidents.filter((i) => i.severity === 'low').length /
                            Math.max(data.incidents.length, 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {data.incidents.filter((i) => i.severity === 'low').length}
                  </span>
                </div>
              </div>
            </div>

            {/* Risk Statistics */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Rủi ro Theo Mức độ</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Rất cao</span>
                  <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-red-600 h-2 rounded-full"
                      style={{
                        width: `${
                          (data.risks.filter((r) => r.levelLabel === 'critical').length /
                            Math.max(data.risks.length, 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {data.risks.filter((r) => r.levelLabel === 'critical').length}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Cao</span>
                  <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-600 h-2 rounded-full"
                      style={{
                        width: `${
                          (data.risks.filter((r) => r.levelLabel === 'high').length /
                            Math.max(data.risks.length, 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {data.risks.filter((r) => r.levelLabel === 'high').length}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Trung bình</span>
                  <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-amber-600 h-2 rounded-full"
                      style={{
                        width: `${
                          (data.risks.filter((r) => r.levelLabel === 'medium').length /
                            Math.max(data.risks.length, 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {data.risks.filter((r) => r.levelLabel === 'medium').length}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Thấp</span>
                  <div className="flex-1 mx-3 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-emerald-600 h-2 rounded-full"
                      style={{
                        width: `${
                          (data.risks.filter((r) => r.levelLabel === 'low').length /
                            Math.max(data.risks.length, 1)) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {data.risks.filter((r) => r.levelLabel === 'low').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
