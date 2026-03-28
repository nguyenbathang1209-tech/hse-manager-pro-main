import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/ui/button';
import { useData } from '@/contexts/DataContext';
import { Plus, Search, Download, Trash2, FileText, Edit2 } from 'lucide-react';
import { toast } from 'sonner';

interface SOPForm {
  title: string;
  content: string;
  category: string;
  department: string;
  regulationId?: number;
  file?: File;
}

export default function SOP() {
  const { data } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<SOPForm>({
    title: '',
    content: '',
    category: 'procedure',
    department: '',
  });

  const handleAddSOP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.content) {
      toast.error('Vui lòng điền tiêu đề và nội dung');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('content', form.content);
      formData.append('category', form.category);
      formData.append('department', form.department);
      if (form.regulationId) {
        formData.append('regulationId', form.regulationId.toString());
      }
      if (form.file) {
        formData.append('file', form.file);
      }

      const res = await fetch('/api/sop', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        throw new Error('Failed to create SOP');
      }

      toast.success('✅ SOP tạo thành công');
      setForm({ title: '', content: '', category: 'procedure', department: '' });
      setShowForm(false);
      window.location.reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Lỗi khi tạo SOP');
    } finally {
      setLoading(false);
    }
  };

  // Filter SOPs
  const filteredSOPs = data.sops.filter((sop) => {
    const matchesSearch =
      sop.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sop.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'all' || sop.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const isReviewDue = (reviewDate: string) => {
    return new Date(reviewDate) < new Date();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="SOP & Quy trình"
        description="Quản lý các quy trình vận hành chuẩn (SOP) và tài liệu hướng dẫn"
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
                  placeholder="Tìm kiếm SOP..."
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
                <option value="active">Hoạt động</option>
                <option value="inactive">Không hoạt động</option>
                <option value="archived">Lưu trữ</option>
              </select>
            </div>

            {/* Add Button */}
            <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium">
              <Plus className="w-4 h-4" />
              Thêm SOP
            </button>
          </div>
        </div>

        {/* SOPs Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {filteredSOPs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Mã SOP
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Tên
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Phiên bản
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Hiệu lực
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Rà soát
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
                  {filteredSOPs.map((sop) => (
                    <tr key={sop.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{sop.code}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                        {sop.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{sop.version}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{sop.effectiveDate}</td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={
                            isReviewDue(sop.reviewDate)
                              ? 'text-red-600 font-semibold'
                              : 'text-gray-600'
                          }
                        >
                          {sop.reviewDate}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge
                          variant={
                            sop.status === 'active'
                              ? 'success'
                              : sop.status === 'inactive'
                              ? 'warning'
                              : 'neutral'
                          }
                          size="sm"
                        >
                          {sop.status === 'active'
                            ? 'Hoạt động'
                            : sop.status === 'inactive'
                            ? 'Không hoạt động'
                            : 'Lưu trữ'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm flex gap-2">
                        <button className="text-blue-600 hover:text-blue-900 transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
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
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Không tìm thấy SOP nào</p>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-gray-900">{data.sops.length}</p>
            <p className="text-xs text-gray-600 mt-1">Tổng SOP</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-emerald-600">
              {data.sops.filter((s) => s.status === 'active').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Hoạt động</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-amber-600">
              {data.sops.filter((s) => isReviewDue(s.reviewDate)).length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Cần rà soát</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-gray-600">
              {data.sops.filter((s) => s.status === 'archived').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Lưu trữ</p>
          </div>
        </div>
      </main>
    </div>
  );
}
