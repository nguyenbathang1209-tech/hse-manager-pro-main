import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Badge } from '@/components/Badge';
import { useData } from '@/contexts/DataContext';
import { Plus, Search, Trash2 } from 'lucide-react';

export default function Risks() {
  const { data, deleteRisk } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState<string>('all');

  // Filter risks
  const filteredRisks = data.risks.filter((risk) => {
    const matchesSearch =
      risk.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      risk.hazard.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesLevel =
      filterLevel === 'all' || risk.levelLabel === filterLevel;

    return matchesSearch && matchesLevel;
  });

  const getRiskColor = (level: string) => {
    if (level === 'critical') return 'danger';
    if (level === 'high') return 'danger';
    if (level === 'medium') return 'warning';
    return 'success';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Đánh giá Rủi ro"
        description="Quản lý ma trận rủi ro và các biện pháp kiểm soát"
      />

      <main className="p-8 max-w-7xl mx-auto">
        {/* Toolbar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex-1 flex gap-3">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Tìm kiếm rủi ro..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Filter */}
              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              >
                <option value="all">Tất cả Mức độ</option>
                <option value="low">Thấp</option>
                <option value="medium">Trung bình</option>
                <option value="high">Cao</option>
                <option value="critical">Rất cao</option>
              </select>
            </div>

            {/* Add Button */}
            <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium">
              <Plus className="w-4 h-4" />
              Thêm Rủi ro
            </button>
          </div>
        </div>

        {/* Risk Matrix */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Ma trận Rủi ro</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Risk Distribution */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Phân bố Rủi ro</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 bg-red-50 rounded">
                  <span className="text-sm text-gray-700">Rất cao (Critical)</span>
                  <Badge variant="danger" size="sm">
                    {data.risks.filter((r) => r.levelLabel === 'critical').length}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-2 bg-orange-50 rounded">
                  <span className="text-sm text-gray-700">Cao (High)</span>
                  <Badge variant="danger" size="sm">
                    {data.risks.filter((r) => r.levelLabel === 'high').length}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-2 bg-amber-50 rounded">
                  <span className="text-sm text-gray-700">Trung bình (Medium)</span>
                  <Badge variant="warning" size="sm">
                    {data.risks.filter((r) => r.levelLabel === 'medium').length}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-2 bg-emerald-50 rounded">
                  <span className="text-sm text-gray-700">Thấp (Low)</span>
                  <Badge variant="success" size="sm">
                    {data.risks.filter((r) => r.levelLabel === 'low').length}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Status Distribution */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Trạng thái Xử lý</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 bg-red-50 rounded">
                  <span className="text-sm text-gray-700">Đang mở</span>
                  <Badge variant="danger" size="sm">
                    {data.risks.filter((r) => r.status === 'open').length}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-2 bg-emerald-50 rounded">
                  <span className="text-sm text-gray-700">Đã xử lý</span>
                  <Badge variant="success" size="sm">
                    {data.risks.filter((r) => r.status === 'closed').length}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Risks Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {filteredRisks.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Mối nguy
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Khu vực
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Khả năng
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Hậu quả
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Mức độ
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Trạng thái
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredRisks.map((risk) => (
                    <tr key={risk.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{risk.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                        {risk.hazard}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{risk.areaLabel}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-center text-amber-600">
                        {risk.likelihood}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-center text-red-600">
                        {risk.consequence}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge variant={getRiskColor(risk.levelLabel)} size="sm">
                          Mức {risk.level}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge
                          variant={risk.status === 'closed' ? 'success' : 'warning'}
                          size="sm"
                        >
                          {risk.status === 'closed' ? 'Đã xử lý' : 'Đang mở'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => deleteRisk(risk.id)}
                          className="text-red-600 hover:text-red-900 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center">
              <p className="text-gray-600">Không tìm thấy rủi ro nào</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
