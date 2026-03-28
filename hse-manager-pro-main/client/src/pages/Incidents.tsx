import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Badge } from '@/components/Badge';
import { useData } from '@/contexts/DataContext';
import { Plus, Search, Filter, Trash2, X, Upload, AlertCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface IncidentFormData {
  description: string;
  type: string;
  severity: string;
  reporter: string;
  location?: string;
  witnesses?: string;
  file?: File;
}

export default function Incidents() {
  const { data, deleteIncident } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  // ✅ FIXED: Move useMutation to component level (outside event handler)
  const createMutation = trpc.incidents.create.useMutation();

  const [formData, setFormData] = useState<IncidentFormData>({
    description: '',
    type: 'incident',
    severity: 'medium',
    reporter: '',
  });

  // Filter incidents
  const filteredIncidents = data.incidents.filter((incident) => {
    const matchesSearch =
      incident.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.reporter.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'all' || incident.status === filterStatus;
    const matchesSeverity = filterSeverity === 'all' || incident.severity === filterSeverity;

    return matchesSearch && matchesStatus && matchesSeverity;
  });

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setFilePreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setFilePreview(null);
      }
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (!formData.description || !formData.reporter) {
        setError('Vui lòng điền đầy đủ các trường bắt buộc');
        setIsSubmitting(false);
        return;
      }

      console.log("[Incidents] 🚀 Form submit:", formData);

      // ✅ Use the mutation that's already defined at component level
      createMutation.mutate(
        {
          code: `INC${Date.now()}`, // Generate unique code
          title: `Sự cố - ${formData.description.substring(0, 50)}`,
          description: formData.description,
          type: (formData.type as any) || 'incident',
          severity: (formData.severity as any) || 'medium',
          location: formData.location,
          affectedPersons: 0,
          witnesses: formData.witnesses,
        },
        {
          onSuccess: async (result) => {
            console.log("[Incidents] ✅ Incident created in DB:", result);

            const newIncident = result as any;
            const incidentId = newIncident?.id;

            if (!incidentId) {
              setError('Không thể tạo sự cố - ID trống');
              setIsSubmitting(false);
              return;
            }

            console.log("[Incidents] ✅ Incident created with ID:", incidentId);

            // STEP 2: If file selected, upload it with correct ID
            if (selectedFile) {
              try {
                console.log("[Incidents] 📤 Uploading file...", {
                  fileName: selectedFile.name,
                  moduleType: 'incident',
                  moduleId: incidentId,
                });

                const uploadFormData = new FormData();
                uploadFormData.append('file', selectedFile);
                uploadFormData.append('moduleType', 'incident');
                uploadFormData.append('moduleId', String(incidentId));

                const uploadResponse = await fetch('/api/upload', {
                  method: 'POST',
                  body: uploadFormData,
                });

                if (!uploadResponse.ok) {
                  const errorData = await uploadResponse.json();
                  console.error("[Incidents] ❌ Upload failed:", errorData);
                  console.warn("[Incidents] ⚠️ File upload failed but incident was created");
                } else {
                  const uploadResult = await uploadResponse.json();
                  console.log("[Incidents] ✅ File uploaded:", uploadResult);
                }
              } catch (uploadError) {
                console.error("[Incidents] ❌ Upload error:", uploadError);
                console.warn("[Incidents] ⚠️ File upload failed but incident was created");
              }
            }

            // STEP 3: Reset form
            setFormData({
              description: '',
              type: 'incident',
              severity: 'medium',
              reporter: '',
            });
            setSelectedFile(null);
            setFilePreview(null);
            setShowForm(false);

            console.log("[Incidents] ✅ Form reset, sự cố được tạo thành công");
            setIsSubmitting(false);
          },
          onError: (error) => {
            const message = error instanceof Error ? error.message : 'Lỗi khi tạo sự cố';
            setError(message);
            console.error("[Incidents] ❌ API error:", error);
            setIsSubmitting(false);
          },
        }
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Lỗi khi xác nhận dữ liệu';
      setError(message);
      console.error('[Incidents] ❌ Validation error:', err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Sự cố & Tai nạn"
        description="Quản lý báo cáo sự cố, tai nạn và near miss"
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
                  placeholder="Tìm kiếm sự cố..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Filters */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
              >
                <option value="all">Tất cả Trạng thái</option>
                <option value="open">Đang mở</option>
                <option value="investigating">Đang điều tra</option>
                <option value="closed">Đã đóng</option>
              </select>

              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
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
            <button 
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
            >
              <Plus className="w-4 h-4" />
              Thêm Sự cố
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {filteredIncidents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Mô tả
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Loại
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Mức độ
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Trạng thái
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Ngày
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Người báo cáo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredIncidents.map((incident) => (
                    <tr key={incident.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{incident.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                        {incident.description}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge variant="info" size="sm">
                          {incident.typeLabel}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge
                          variant={
                            incident.severity === 'critical' || incident.severity === 'high'
                              ? 'danger'
                              : incident.severity === 'medium'
                              ? 'warning'
                              : 'success'
                          }
                          size="sm"
                        >
                          {incident.severity === 'critical'
                            ? 'Rất cao'
                            : incident.severity === 'high'
                            ? 'Cao'
                            : incident.severity === 'medium'
                            ? 'Trung bình'
                            : 'Thấp'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge
                          variant={
                            incident.status === 'closed'
                              ? 'success'
                              : incident.status === 'investigating'
                              ? 'warning'
                              : 'info'
                          }
                          size="sm"
                        >
                          {incident.status === 'closed'
                            ? 'Đã đóng'
                            : incident.status === 'investigating'
                            ? 'Đang điều tra'
                            : 'Đang mở'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{incident.date}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{incident.reporter}</td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => deleteIncident(incident.id)}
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
              <p className="text-gray-600">Không tìm thấy sự cố nào</p>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-gray-900">{data.incidents.length}</p>
            <p className="text-xs text-gray-600 mt-1">Tổng Sự cố</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-red-600">
              {data.incidents.filter((i) => i.status === 'open').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Đang mở</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-amber-600">
              {data.incidents.filter((i) => i.status === 'investigating').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Đang điều tra</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-emerald-600">
              {data.incidents.filter((i) => i.status === 'closed').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Đã đóng</p>
          </div>
        </div>
      </main>

      {/* Create Incident Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Báo Cáo Sự Cố Mới</h2>
              <button
                onClick={() => setShowForm(false)}
                disabled={isSubmitting}
                className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {error && (
              <div className="m-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-900">Lỗi</p>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mô Tả Sự Cố *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  disabled={isSubmitting}
                  required
                  placeholder="Nhập mô tả chi tiết về sự cố"
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Loại Sự Cố *
                  </label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleFormChange}
                    disabled={isSubmitting}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                  >
                    <option value="near_miss">Near Miss</option>
                    <option value="unsafe_act">Hành Động Không An Toàn</option>
                    <option value="unsafe_condition">Điều Kiện Không An Toàn</option>
                    <option value="incident">Sự Cố</option>
                    <option value="accident">Tai Nạn</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mức Độ Nghiêm Trọng *
                  </label>
                  <select
                    name="severity"
                    value={formData.severity}
                    onChange={handleFormChange}
                    disabled={isSubmitting}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                  >
                    <option value="low">Thấp</option>
                    <option value="medium">Trung Bình</option>
                    <option value="high">Cao</option>
                    <option value="critical">Rất Cao</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Người Báo Cáo *
                </label>
                <input
                  type="text"
                  name="reporter"
                  value={formData.reporter}
                  onChange={handleFormChange}
                  disabled={isSubmitting}
                  required
                  placeholder="Nhập tên người báo cáo"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Địa Điểm
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location || ''}
                  onChange={handleFormChange}
                  disabled={isSubmitting}
                  placeholder="Nhập địa điểm xảy ra sự cố"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nhân Chứng
                </label>
                <input
                  type="text"
                  name="witnesses"
                  value={formData.witnesses || ''}
                  onChange={handleFormChange}
                  disabled={isSubmitting}
                  placeholder="Nhập tên những nhân chứng"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                />
              </div>

              {/* File Upload */}
              <div className="border-t pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Upload Hình Ảnh/Tài Liệu (Tùy chọn)
                </label>
                <div className="relative">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    disabled={isSubmitting}
                    accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                    className="hidden"
                    id="file-input-incidents"
                  />
                  <label
                    htmlFor="file-input-incidents"
                    className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-colors disabled:opacity-50"
                  >
                    <Upload className="w-5 h-5 text-gray-600" />
                    <span className="text-sm text-gray-600">
                      {selectedFile ? selectedFile.name : 'Chọn file hoặc kéo thả'}
                    </span>
                  </label>
                </div>
                {filePreview && (
                  <div className="mt-3">
                    <img src={filePreview} alt="Preview" className="max-w-xs max-h-32 rounded border border-gray-200" />
                  </div>
                )}
                {selectedFile && (
                  <p className="text-xs text-gray-500 mt-2">
                    File: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                  </p>
                )}
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-wait"
                >
                  {isSubmitting ? 'Đang xử lý...' : 'Báo Cáo Sự Cố'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
    </div>
  );
}

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {filteredIncidents.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Mô tả
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Loại
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Mức độ
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Trạng thái
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Ngày
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Người báo cáo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredIncidents.map((incident) => (
                    <tr key={incident.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{incident.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                        {incident.description}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge variant="info" size="sm">
                          {incident.typeLabel}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge
                          variant={
                            incident.severity === 'critical' || incident.severity === 'high'
                              ? 'danger'
                              : incident.severity === 'medium'
                              ? 'warning'
                              : 'success'
                          }
                          size="sm"
                        >
                          {incident.severity === 'critical'
                            ? 'Rất cao'
                            : incident.severity === 'high'
                            ? 'Cao'
                            : incident.severity === 'medium'
                            ? 'Trung bình'
                            : 'Thấp'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <Badge
                          variant={
                            incident.status === 'closed'
                              ? 'success'
                              : incident.status === 'investigating'
                              ? 'warning'
                              : 'info'
                          }
                          size="sm"
                        >
                          {incident.status === 'closed'
                            ? 'Đã đóng'
                            : incident.status === 'investigating'
                            ? 'Đang điều tra'
                            : 'Đang mở'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{incident.date}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{incident.reporter}</td>
                      <td className="px-6 py-4 text-sm">
                        <button
                          onClick={() => deleteIncident(incident.id)}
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
              <p className="text-gray-600">Không tìm thấy sự cố nào</p>
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-gray-900">{data.incidents.length}</p>
            <p className="text-xs text-gray-600 mt-1">Tổng Sự cố</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-red-600">
              {data.incidents.filter((i) => i.status === 'open').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Đang mở</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-amber-600">
              {data.incidents.filter((i) => i.status === 'investigating').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Đang điều tra</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-200 text-center">
            <p className="text-2xl font-bold text-emerald-600">
              {data.incidents.filter((i) => i.status === 'closed').length}
            </p>
            <p className="text-xs text-gray-600 mt-1">Đã đóng</p>
          </div>
        </div>
      </main>
    </div>
  );
}
