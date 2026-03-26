import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Badge } from '@/components/Badge';
import { useData } from '@/contexts/DataContext';
import { Plus, Search, AlertTriangle, Trash2 } from 'lucide-react';

export default function Training() {
  const { data, deleteTraining } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Filter training
  const filteredTraining = data.training.filter((training) => {
    const matchesSearch =
      training.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      training.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      training.instructor?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'all' || training.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Check expiry
  const isExpired = (expiryDate?: string) => {
    if (!expiryDate) return false;
    return new Date(expiryDate) < new Date();
  };

  const isExpiringSoon = (expiryDate?: string) => {
    if (!expiryDate) return false;
    const today = new Date();
    const expiry = new Date(expiryDate);
    const daysUntilExpiry = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Đào tạo"
        description="Quản lý các khóa đào tạo và chứng chỉ nhân viên"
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
                  placeholder="Tìm kiếm khóa đào tạo..."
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
                <option value="scheduled">Đã lên lịch</option>
                <option value="completed">Hoàn thành</option>
                <option value="expired">Hết hạn</option>
              </select>
            </div>

            {/* Add Button */}
            <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium">
              <Plus className="w-4 h-4" />
              Thêm Khóa đào tạo
            </button>
          </div>
        </div>

        {/* Expiring Soon Alert */}
        {data.training.some((t) => isExpiringSoon(t.expiryDate)) && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-900">Chứng chỉ sắp hết hạn</p>
              <p className="text-sm text-amber-800 mt-1">
                Có {data.training.filter((t) => isExpiringSoon(t.expiryDate)).length} khóa đào tạo sắp hết hạn trong vòng 30 ngày
              </p>
            </div>
          </div>
        )}

        {/* Training Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {filteredTraining.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Tên Khóa học
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Loại
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Ngày Đào tạo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Giảng viên
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Hết hạn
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
                  {filteredTraining.map((training) => (
                    <tr key={training.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{training.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                        {training.name}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge variant="info" size="sm">
                          {training.typeLabel}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{training.date}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{training.instructor || '-'}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {training.expiryDate ? (
                          <span
                            className={
                              isExpired(training.expiryDate)
                                ? 'text-red-600 font-semibold'
                                : isExpiringSoon(training.expiryDate)
                                ? 'text-amber-600 font-semibold'
                                : ''
                            }
                          >
                            {training.expiryDate}
                          </span>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge
                          variant={
                            isExpired(training.expiryDate)
                              ? 'danger'
                              : isExpiringSoon(training.expiryDate)
                              ? 'warning'
                              : training.status === 'completed'
                              ? 'success'
                              : 'info'
                          }
                          size="sm"
                        >
                          {isExpired(training.expiryDate)
                            ? 'Hết hạn'
                            : isExpiringSoon(training.expiryDate)
                            ? 'Sắp hết hạn'
                            : training.status === 'completed'
                            ? 'Hoàn thành'
                            : 'Đã lên lịch'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => deleteTraining(training.id)}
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
              <p className="text-gray-600">Không tìm thấy khóa đào tạo nào</p>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-gray-900">{data.training.length}</p>
            <p className="text-xs text-gray-600 mt-1">Tổng Khóa đào tạo</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-emerald-600">
              {data.training.filter((t) => t.status === 'completed').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Hoàn thành</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-amber-600">
              {data.training.filter((t) => isExpiringSoon(t.expiryDate)).length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Sắp hết hạn</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-red-600">
              {data.training.filter((t) => isExpired(t.expiryDate)).length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Hết hạn</p>
          </div>
        </div>
      </main>
    </div>
  );
}
