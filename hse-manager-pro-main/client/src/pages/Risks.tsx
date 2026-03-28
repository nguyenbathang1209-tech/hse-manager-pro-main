import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { Badge } from '@/components/Badge';
import { useData } from '@/contexts/DataContext';
import { Plus, Search, Trash2, X, Upload, AlertCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface RiskFormData {
  hazard: string;
  area: string;
  likelihood: number;
  consequence: number;
  mitigation: string;
  file?: File;
}

export default function Risks() {
  const { data, deleteRisk } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  // ✅ FIXED: Move useMutation to component level (outside event handler)
  const createMutation = trpc.risks.create.useMutation();

  const [formData, setFormData] = useState<RiskFormData>({
    hazard: '',
    area: '',
    likelihood: 3,
    consequence: 3,
    mitigation: '',
  });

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

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'likelihood' || name === 'consequence' ? parseInt(value) : value,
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
      if (!formData.hazard || !formData.area) {
        setError('Vui lòng điền đầy đủ các trường bắt buộc');
        setIsSubmitting(false);
        return;
      }

      console.log("[Risks] 🚀 Form submit:", formData);

      // ✅ Use the mutation that's already defined at component level
      createMutation.mutate(
        {
          code: `RSK${Date.now()}`, // Generate unique code
          title: `${formData.area} - ${formData.hazard.substring(0, 30)}`,
          description: formData.mitigation,
          hazard: formData.hazard,
          location: formData.area,
          likelihood: formData.likelihood,
          severity: formData.consequence,
          controlMeasures: formData.mitigation,
        },
        {
          onSuccess: async (result) => {
            console.log("[Risks] ✅ Risk created in DB:", result);

            const newRisk = result as any;
            const riskId = newRisk?.id;

            if (!riskId) {
              setError('Không thể tạo rủi ro - ID trống');
              setIsSubmitting(false);
              return;
            }

            console.log("[Risks] ✅ Risk created with ID:", riskId);

            // STEP 2: If file selected, upload it with correct ID
            if (selectedFile) {
              try {
                console.log("[Risks] 📤 Uploading file...", {
                  fileName: selectedFile.name,
                  moduleType: 'risk',
                  moduleId: riskId,
                });

                const uploadFormData = new FormData();
                uploadFormData.append('file', selectedFile);
                uploadFormData.append('moduleType', 'risk');
                uploadFormData.append('moduleId', String(riskId));

                const uploadResponse = await fetch('/api/upload', {
                  method: 'POST',
                  body: uploadFormData,
                });

                if (!uploadResponse.ok) {
                  const errorData = await uploadResponse.json();
                  console.error("[Risks] ❌ Upload failed:", errorData);
                  console.warn("[Risks] ⚠️ File upload failed but risk was created");
                } else {
                  const uploadResult = await uploadResponse.json();
                  console.log("[Risks] ✅ File uploaded:", uploadResult);
                }
              } catch (uploadError) {
                console.error("[Risks] ❌ Upload error:", uploadError);
                console.warn("[Risks] ⚠️ File upload failed but risk was created");
              }
            }

            // STEP 3: Reset form
            setFormData({
              hazard: '',
              area: '',
              likelihood: 3,
              consequence: 3,
              mitigation: '',
            });
            setSelectedFile(null);
            setFilePreview(null);
            setShowForm(false);

            console.log("[Risks] ✅ Form reset, rủi ro được tạo thành công");
            setIsSubmitting(false);
          },
          onError: (error) => {
            const message = error instanceof Error ? error.message : 'Lỗi khi tạo rủi ro';
            setError(message);
            console.error("[Risks] ❌ API error:", error);
            setIsSubmitting(false);
          },
        }
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Lỗi khi xác nhận dữ liệu';
      setError(message);
      console.error('[Risks] ❌ Validation error:', err);
      setIsSubmitting(false);
    }
  };
            body: uploadFormData,
          });

          if (!uploadResponse.ok) {
            throw new Error('Upload file thất bại');
          }

          const uploadResult = await uploadResponse.json();
          console.log('File uploaded for risk:', uploadResult);
        } catch (uploadError) {
          console.error('Upload error:', uploadError);
          throw new Error('Không thể upload file. Rủi ro vẫn được tạo nhưng không có file.');
        }
      }

      // Reset form
      setFormData({
        hazard: '',
        area: '',
        likelihood: 3,
        consequence: 3,
        mitigation: '',
      });
      setSelectedFile(null);
      setFilePreview(null);
      setShowForm(false);

      console.log('Đánh giá rủi ro được tạo thành công:', newId);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Lỗi khi tạo rủi ro';
      setError(message);
      console.error('Form error:', err);
    } finally {
      setIsSubmitting(false);
    }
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
            <button 
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
            >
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

      {/* Create Risk Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Đánh Giá Rủi Ro Mới</h2>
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
                  Mối Nguy *
                </label>
                <textarea
                  name="hazard"
                  value={formData.hazard}
                  onChange={handleFormChange}
                  disabled={isSubmitting}
                  required
                  placeholder="Mô tả mối nguy"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Khu Vực *
                </label>
                <input
                  type="text"
                  name="area"
                  value={formData.area}
                  onChange={handleFormChange}
                  disabled={isSubmitting}
                  required
                  placeholder="Khu vực áp dụng"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Khả Năng Xảy Ra (1-5) *
                  </label>
                  <select
                    name="likelihood"
                    value={formData.likelihood}
                    onChange={handleFormChange}
                    disabled={isSubmitting}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                  >
                    <option value={1}>1 - Rất Thấp</option>
                    <option value={2}>2 - Thấp</option>
                    <option value={3}>3 - Trung Bình</option>
                    <option value={4}>4 - Cao</option>
                    <option value={5}>5 - Rất Cao</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hậu Quả (1-5) *
                  </label>
                  <select
                    name="consequence"
                    value={formData.consequence}
                    onChange={handleFormChange}
                    disabled={isSubmitting}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                  >
                    <option value={1}>1 - Rất Thấp</option>
                    <option value={2}>2 - Thấp</option>
                    <option value={3}>3 - Trung Bình</option>
                    <option value={4}>4 - Cao</option>
                    <option value={5}>5 - Rất Cao</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Biện Pháp Giảm Thiểu
                </label>
                <textarea
                  name="mitigation"
                  value={formData.mitigation}
                  onChange={handleFormChange}
                  disabled={isSubmitting}
                  placeholder="Các biện pháp kiểm soát rủi ro"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                />
              </div>

              {/* File Upload */}
              <div className="border-t pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Upload Tài Liệu Rủi Ro (Tùy chọn)
                </label>
                <div className="relative">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    disabled={isSubmitting}
                    accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                    className="hidden"
                    id="file-input-risks"
                  />
                  <label
                    htmlFor="file-input-risks"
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
                  {isSubmitting ? 'Đang xử lý...' : 'Tạo Đánh Giá Rủi Ro'}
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
