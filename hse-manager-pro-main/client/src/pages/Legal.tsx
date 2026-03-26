import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Badge } from '@/components/Badge';
import { useData } from '@/contexts/DataContext';
import { Plus, Search, ExternalLink, Trash2, Scale } from 'lucide-react';

export default function Legal() {
  const { data } = useData();
  const [searchTerm, setSearchTerm] = useState('');

  // Filter legal items
  const filteredLegal = data.legal.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.content.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Pháp luật"
        description="Quản lý các quy định pháp luật và văn bản liên quan đến HSE"
      />

      <main className="p-8 max-w-7xl mx-auto">
        {/* Toolbar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm kiếm quy định..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Add Button */}
            <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium">
              <Plus className="w-4 h-4" />
              Thêm Quy định
            </button>
          </div>
        </div>

        {/* Legal Items */}
        {filteredLegal.length > 0 ? (
          <div className="space-y-4">
            {filteredLegal.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="p-3 bg-blue-50 rounded-lg flex-shrink-0">
                      <Scale className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
                      {item.number && (
                        <p className="text-sm text-gray-600 mt-1">
                          <span className="font-medium">Số hiệu:</span> {item.number}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="info" size="sm">
                          {item.typeLabel}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <button className="text-red-600 hover:text-red-900 transition-colors flex-shrink-0">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>

                {/* Content */}
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <p className="text-sm text-gray-700">{item.content}</p>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4 pb-4 border-b border-gray-200">
                  <div>
                    <p className="text-xs font-medium text-gray-600 uppercase">Ngày Ban hành</p>
                    <p className="text-sm text-gray-900 mt-1">{item.date}</p>
                  </div>
                  {item.effectiveDate && (
                    <div>
                      <p className="text-xs font-medium text-gray-600 uppercase">Ngày Hiệu lực</p>
                      <p className="text-sm text-gray-900 mt-1">{item.effectiveDate}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-medium text-gray-600 uppercase">ID</p>
                    <p className="text-sm text-gray-900 mt-1">{item.id}</p>
                  </div>
                </div>

                {/* Link */}
                {item.url && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Xem văn bản gốc</span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors text-sm font-medium"
                    >
                      <ExternalLink className="w-4 h-4" />
                      Mở liên kết
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <Scale className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Không tìm thấy quy định nào</p>
          </div>
        )}

        {/* Summary */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Tóm tắt Quy định</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-2xl font-bold text-gray-900">{data.legal.length}</p>
              <p className="text-xs text-gray-600 mt-1">Tổng Quy định</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-2xl font-bold text-blue-600">
                {data.legal.filter((l) => l.typeLabel === 'Luật').length}
              </p>
              <p className="text-xs text-gray-600 mt-1">Luật</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-2xl font-bold text-emerald-600">
                {data.legal.filter((l) => l.typeLabel !== 'Luật').length}
              </p>
              <p className="text-xs text-gray-600 mt-1">Khác</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
