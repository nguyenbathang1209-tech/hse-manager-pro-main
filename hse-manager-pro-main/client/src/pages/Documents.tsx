import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Badge } from '@/components/Badge';
import { useData } from '@/contexts/DataContext';
import { Plus, Search, Download, Trash2, FileText } from 'lucide-react';

export default function Documents() {
  const { data, deleteDocument } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Filter documents
  const filteredDocuments = data.documents.filter((doc) => {
    const matchesSearch =
      doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.tags?.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = filterCategory === 'all' || doc.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      report: 'Báo cáo',
      template: 'Biểu mẫu',
      procedure: 'Quy trình',
      policy: 'Chính sách',
    };
    return labels[category] || category;
  };

  const getFileIcon = (type: string) => {
    const icons: Record<string, string> = {
      pdf: '📄',
      xlsx: '📊',
      docx: '📝',
      pptx: '📽️',
      zip: '📦',
    };
    return icons[type] || '📎';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Tài liệu HSE"
        description="Quản lý tài liệu, biểu mẫu và quy trình HSE"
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
                  placeholder="Tìm kiếm tài liệu..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Filter */}
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              >
                <option value="all">Tất cả Danh mục</option>
                <option value="report">Báo cáo</option>
                <option value="template">Biểu mẫu</option>
                <option value="procedure">Quy trình</option>
                <option value="policy">Chính sách</option>
              </select>
            </div>

            {/* Add Button */}
            <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium">
              <Plus className="w-4 h-4" />
              Tải lên Tài liệu
            </button>
          </div>
        </div>

        {/* Documents Grid */}
        {filteredDocuments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDocuments.map((doc) => (
              <div
                key={doc.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="text-3xl">{getFileIcon(doc.type)}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{doc.name}</h3>
                      <p className="text-xs text-gray-600 mt-1">{doc.type.toUpperCase()}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteDocument(doc.id)}
                    className="text-red-600 hover:text-red-900 transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Category & Size */}
                <div className="flex items-center justify-between mb-3">
                  <Badge variant="info" size="sm">
                    {getCategoryLabel(doc.category)}
                  </Badge>
                  <span className="text-xs text-gray-600">{doc.size}</span>
                </div>

                {/* Description */}
                {doc.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{doc.description}</p>
                )}

                {/* Tags */}
                {doc.tags && doc.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-3">
                    {doc.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                  <div className="text-xs text-gray-600">
                    <p>{doc.date}</p>
                    <p className="text-gray-500">{doc.uploader}</p>
                  </div>
                  <button className="text-emerald-600 hover:text-emerald-700 transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Không tìm thấy tài liệu nào</p>
          </div>
        )}

        {/* Summary */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-gray-900">{data.documents.length}</p>
            <p className="text-xs text-gray-600 mt-1">Tổng Tài liệu</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-blue-600">
              {data.documents.filter((d) => d.category === 'report').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Báo cáo</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-emerald-600">
              {data.documents.filter((d) => d.category === 'template').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Biểu mẫu</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-purple-600">
              {data.documents.filter((d) => d.category === 'procedure').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Quy trình</p>
          </div>
        </div>
      </main>
    </div>
  );
}
