import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Badge } from '@/components/Badge';
import { useData } from '@/contexts/DataContext';
import { Plus, Search, Trash2, DollarSign } from 'lucide-react';

export default function Budget() {
  const { data } = useData();
  const [searchTerm, setSearchTerm] = useState('');

  // Filter budget items
  const filteredItems = data.budget.items.filter((item) => {
    const matchesSearch =
      item.item.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  // Calculate statistics
  const totalSpent = data.budget.items.reduce((sum, item) => sum + item.amount, 0);
  const remainingBudget = data.budget.total - totalSpent;
  const utilizationPercentage = Math.round((totalSpent / data.budget.total) * 100);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Ngân sách HSE"
        description="Quản lý chi phí và ngân sách an toàn, sức khỏe, môi trường"
      />

      <main className="p-8 max-w-7xl mx-auto">
        {/* Budget Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Total Budget */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-600">Tổng Ngân sách</p>
              <DollarSign className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{formatCurrency(data.budget.total)}</p>
          </div>

          {/* Total Spent */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-600">Đã Chi</p>
              <DollarSign className="w-5 h-5 text-red-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{formatCurrency(totalSpent)}</p>
            <p className="text-xs text-gray-600 mt-2">{utilizationPercentage}% sử dụng</p>
          </div>

          {/* Remaining Budget */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-600">Còn Lại</p>
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{formatCurrency(remainingBudget)}</p>
            <p className="text-xs text-gray-600 mt-2">{100 - utilizationPercentage}% còn lại</p>
          </div>
        </div>

        {/* Budget Progress */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Tiến độ Sử dụng Ngân sách</h2>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full transition-all ${
                utilizationPercentage > 80
                  ? 'bg-red-500'
                  : utilizationPercentage > 60
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${utilizationPercentage}%` }}
            />
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-sm text-gray-600">0%</span>
            <span className="text-sm font-semibold text-gray-900">{utilizationPercentage}%</span>
            <span className="text-sm text-gray-600">100%</span>
          </div>
        </div>

        {/* Toolbar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm kiếm khoản chi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Add Button */}
            <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium">
              <Plus className="w-4 h-4" />
              Thêm Khoản chi
            </button>
          </div>
        </div>

        {/* Budget Items Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {filteredItems.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Khoản mục
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Loại Chi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Số tiền
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Ngày Chi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Mô tả
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{item.item}</td>
                      <td className="px-6 py-4 text-sm">
                        <Badge variant="info" size="sm">
                          {item.type}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-red-600">
                        {formatCurrency(item.amount)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{item.date}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                        {item.description || '-'}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button className="text-red-600 hover:text-red-900 transition-colors">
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
              <p className="text-gray-600">Không tìm thấy khoản chi nào</p>
            </div>
          )}
        </div>

        {/* Budget Summary by Type */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Chi tiêu Theo Loại</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from(new Set(data.budget.items.map((i) => i.type))).map((type) => {
              const typeTotal = data.budget.items
                .filter((i) => i.type === type)
                .reduce((sum, item) => sum + item.amount, 0);
              const typeCount = data.budget.items.filter((i) => i.type === type).length;

              return (
                <div key={type} className="p-4 bg-gray-50 rounded-lg text-center">
                  <p className="text-sm font-semibold text-gray-700 mb-2">{type}</p>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(typeTotal)}</p>
                  <p className="text-xs text-gray-600 mt-1">{typeCount} khoản</p>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
