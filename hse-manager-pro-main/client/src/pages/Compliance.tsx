import React from 'react';
import { Header } from '@/components/Header';
import { Badge } from '@/components/Badge';
import { CheckCircle, AlertCircle } from 'lucide-react';

export default function Compliance() {
  const complianceItems = [
    {
      id: 'ISO001',
      standard: 'ISO 45001:2018',
      requirement: '4.1 Hiểu biết về tổ chức và bối cảnh của nó',
      status: 'compliant',
      lastAudit: '2025-01-15',
      nextAudit: '2025-07-15',
      evidence: 'Tài liệu đánh giá bối cảnh',
    },
    {
      id: 'ISO002',
      standard: 'ISO 45001:2018',
      requirement: '4.2 Hiểu biết về nhu cầu và kỳ vọng của các bên liên quan',
      status: 'compliant',
      lastAudit: '2025-01-15',
      nextAudit: '2025-07-15',
      evidence: 'Danh sách bên liên quan',
    },
    {
      id: 'ISO003',
      standard: 'ISO 45001:2018',
      requirement: '5.1 Lãnh đạo và cam kết',
      status: 'compliant',
      lastAudit: '2025-01-10',
      nextAudit: '2025-07-10',
      evidence: 'Chính sách HSSE',
    },
    {
      id: 'ISO004',
      standard: 'ISO 45001:2018',
      requirement: '6.1 Biện pháp để giải quyết rủi ro và cơ hội',
      status: 'non_compliant',
      lastAudit: '2025-01-08',
      nextAudit: '2025-07-08',
      evidence: 'Cần cập nhật quy trình đánh giá rủi ro',
    },
    {
      id: 'ISO005',
      standard: 'ISO 14001:2015',
      requirement: '4.1 Hiểu biết về tổ chức',
      status: 'compliant',
      lastAudit: '2025-01-12',
      nextAudit: '2025-07-12',
      evidence: 'Tài liệu phân tích môi trường',
    },
    {
      id: 'ISO006',
      standard: 'ISO 14001:2015',
      requirement: '6.1 Biện pháp để giải quyết rủi ro và cơ hội',
      status: 'compliant',
      lastAudit: '2025-01-12',
      nextAudit: '2025-07-12',
      evidence: 'Kế hoạch quản lý môi trường',
    },
  ];

  const complianceStats = {
    total: complianceItems.length,
    compliant: complianceItems.filter((i) => i.status === 'compliant').length,
    nonCompliant: complianceItems.filter((i) => i.status === 'non_compliant').length,
    complianceRate: Math.round(
      (complianceItems.filter((i) => i.status === 'compliant').length /
        complianceItems.length) *
        100
    ),
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Tuân thủ ISO"
        description="Quản lý tuân thủ tiêu chuẩn ISO 45001:2018 và ISO 14001:2015"
      />

      <main className="p-8 max-w-7xl mx-auto">
        {/* Compliance Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Tổng Yêu cầu</p>
            <p className="text-3xl font-bold text-gray-900">{complianceStats.total}</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Tuân thủ</p>
            <p className="text-3xl font-bold text-emerald-600">{complianceStats.compliant}</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Không Tuân thủ</p>
            <p className="text-3xl font-bold text-red-600">{complianceStats.nonCompliant}</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <p className="text-sm font-medium text-gray-600 mb-2">Tỷ lệ Tuân thủ</p>
            <p className="text-3xl font-bold text-blue-600">{complianceStats.complianceRate}%</p>
          </div>
        </div>

        {/* Compliance Progress */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Tiến độ Tuân thủ</h2>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div
              className={`h-full transition-all ${
                complianceStats.complianceRate > 80
                  ? 'bg-emerald-500'
                  : complianceStats.complianceRate > 60
                  ? 'bg-amber-500'
                  : 'bg-red-500'
              }`}
              style={{ width: `${complianceStats.complianceRate}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-sm text-gray-600">0%</span>
            <span className="text-sm font-semibold text-gray-900">{complianceStats.complianceRate}%</span>
            <span className="text-sm text-gray-600">100%</span>
          </div>
        </div>

        {/* Compliance Items */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Tiêu chuẩn
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Yêu cầu
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Kiểm toán Cuối
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Kiểm toán Tiếp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Bằng chứng
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {complianceItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{item.standard}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                      {item.requirement}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        {item.status === 'compliant' ? (
                          <>
                            <CheckCircle className="w-4 h-4 text-emerald-600" />
                            <Badge variant="success" size="sm">
                              Tuân thủ
                            </Badge>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-4 h-4 text-red-600" />
                            <Badge variant="danger" size="sm">
                              Không tuân thủ
                            </Badge>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{item.lastAudit}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{item.nextAudit}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                      {item.evidence}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Standards Overview */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">ISO 45001:2018</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Tuân thủ</span>
                <span className="text-sm font-semibold text-emerald-600">
                  {complianceItems.filter((i) => i.standard === 'ISO 45001:2018' && i.status === 'compliant').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Không tuân thủ</span>
                <span className="text-sm font-semibold text-red-600">
                  {complianceItems.filter((i) => i.standard === 'ISO 45001:2018' && i.status === 'non_compliant').length}
                </span>
              </div>
              <div className="pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-600">
                  Tiêu chuẩn quản lý an toàn và sức khỏe lao động
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">ISO 14001:2015</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Tuân thủ</span>
                <span className="text-sm font-semibold text-emerald-600">
                  {complianceItems.filter((i) => i.standard === 'ISO 14001:2015' && i.status === 'compliant').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Không tuân thủ</span>
                <span className="text-sm font-semibold text-red-600">
                  {complianceItems.filter((i) => i.standard === 'ISO 14001:2015' && i.status === 'non_compliant').length}
                </span>
              </div>
              <div className="pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-600">
                  Tiêu chuẩn quản lý môi trường
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
