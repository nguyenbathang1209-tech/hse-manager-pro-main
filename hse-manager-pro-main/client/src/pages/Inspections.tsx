import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Badge } from '@/components/Badge';
import { useData } from '@/contexts/DataContext';
import { Plus, Search, Trash2 } from 'lucide-react';

export default function Inspections() {
  const { data, deleteInspection } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Filter inspections
  const filteredInspections = data.inspections.filter((inspection) => {
    const matchesSearch =
      inspection.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inspection.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inspection.inspector.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'all' || inspection.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Thanh tra"
        description="Quản lý các đợt thanh tra định kỳ và đặc biệt"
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
                  placeholder="Tìm kiếm thanh tra..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Filter */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              >
                <option value="all">Tất cả Trạng thái</option>
                <option value="pending">Chờ xử lý</option>
                <option value="completed">Hoàn thành</option>
                <option value="failed">Không đạt</option>
              </select>
            </div>

            {/* Add Button */}
            <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium">
              <Plus className="w-4 h-4" />
              Tạo Thanh tra
            </button>
          </div>
        </div>

        {/* Inspections Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {filteredInspections.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Khu vực
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Loại
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Ngày
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Người thanh tra
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Trạng thái
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Kết quả
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredInspections.map((inspection) => (
                    <tr key={inspection.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{inspection.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{inspection.areaLabel}</td>
                      <td className="px-6 py-4 text-sm">
                        <Badge variant="info" size="sm">
                          {inspection.typeLabel}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{inspection.date}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{inspection.inspector}</td>
                      <td className="px-6 py-4 text-sm">
                        <Badge
                          variant={
                            inspection.status === 'completed'
                              ? 'success'
                              : inspection.status === 'failed'
                              ? 'danger'
                              : 'warning'
                          }
                          size="sm"
                        >
                          {inspection.status === 'completed'
                            ? 'Hoàn thành'
                            : inspection.status === 'failed'
                            ? 'Không đạt'
                            : 'Chờ xử lý'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {inspection.result ? (
                          <Badge
                            variant={inspection.result === 'pass' ? 'success' : 'danger'}
                            size="sm"
                          >
                            {inspection.result === 'pass' ? 'Đạt' : 'Không đạt'}
                          </Badge>
                        ) : (
                          <span className="text-gray-500">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => deleteInspection(inspection.id)}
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
              <p className="text-gray-600">Không tìm thấy thanh tra nào</p>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-gray-900">{data.inspections.length}</p>
            <p className="text-xs text-gray-600 mt-1">Tổng Thanh tra</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-emerald-600">
              {data.inspections.filter((i) => i.status === 'completed').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Hoàn thành</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-amber-600">
              {data.inspections.filter((i) => i.status === 'pending').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Chờ xử lý</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-red-600">
              {data.inspections.filter((i) => i.status === 'failed').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Không đạt</p>
          </div>
        </div>
      </main>
    </div>
  );
}
