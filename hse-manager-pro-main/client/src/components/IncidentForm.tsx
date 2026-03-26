import React, { useState } from 'react';
import { X, Upload, Plus } from 'lucide-react';
import { Badge } from './Badge';
import { trpc } from '../lib/trpc';

interface IncidentFormProps {
  onClose: () => void;
  onSubmit: (data: any) => void;
}

export const IncidentForm: React.FC<IncidentFormProps> = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    description: '',
    type: 'incident' as const,
    severity: 'medium' as const,
    location: '',
    affectedPersons: 0,
    witnesses: '',
    riskId: '',
    riskTitle: '',
  });

  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'affectedPeople' ? parseInt(value) || 0 : value,
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleAnalyze = async () => {
    if (!formData.description) return;
    setAnalyzing(true);
    try {
      const analysis = await trpc.ai.analyzeIncident.mutate({
        title: formData.title,
        description: formData.description,
        type: formData.type,
        severity: formData.severity,
      });
      setAiAnalysis(analysis);
    } catch (error) {
      console.error('AI analysis failed:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Báo Cáo Sự Cố Mới</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mã Sự Cố <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="INC-001"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tiêu Đề <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Mô tả ngắn gọn sự cố"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          {/* Type & Severity */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loại Sự Cố <span className="text-red-500">*</span>
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              >
                <option value="near_miss">Gần như tai nạn</option>
                <option value="unsafe_act">Hành động không an toàn</option>
                <option value="unsafe_condition">Điều kiện không an toàn</option>
                <option value="incident">Sự cố</option>
                <option value="accident">Tai nạn</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mức Độ Nghiêm Trọng <span className="text-red-500">*</span>
              </label>
              <select
                name="severity"
                value={formData.severity}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              >
                <option value="low">Thấp</option>
                <option value="medium">Trung bình</option>
                <option value="high">Cao</option>
                <option value="critical">Rất cao</option>
              </select>
            </div>
          </div>

          {/* Location & Affected Persons */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Địa Điểm
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Khu vực xảy ra sự cố"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Số Người Bị Ảnh Hưởng
              </label>
              <input
                type="number"
                name="affectedPersons"
                value={formData.affectedPersons}
                onChange={handleChange}
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mô Tả Chi Tiết <span className="text-red-500">*</span>
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Mô tả chi tiết sự cố..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              required
            />
          </div>

          {/* Witnesses */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nhân Chứng
            </label>
            <textarea
              name="witnesses"
              value={formData.witnesses}
              onChange={handleChange}
              rows={2}
              placeholder="Tên các nhân chứng (cách nhau bằng dấu phẩy)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          {/* Risk Linking */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Liên Kết Với Rủi Ro (Tùy Chọn)
            </label>
            <input
              type="text"
              name="riskTitle"
              value={formData.riskTitle}
              onChange={handleChange}
              placeholder="Tên rủi ro liên quan (sẽ tạo mới nếu không tồn tại)"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          {/* AI Analysis */}
          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Phân Tích AI</h3>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing || !formData.description}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {analyzing ? 'Đang phân tích...' : 'Phân Tích Với AI'}
              </button>
            </div>

            {aiAnalysis && (
              <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium">Nguyên Nhân Gốc:</h4>
                  <p className="text-sm text-gray-700">{aiAnalysis.root_cause}</p>
                </div>
                <div>
                  <h4 className="font-medium">Phân Tích 5 Tại Sao:</h4>
                  <p className="text-sm text-gray-700">{aiAnalysis.root_cause_analysis}</p>
                </div>
                <div>
                  <h4 className="font-medium">Hành Động Khắc Phục Đề Xuất:</h4>
                  <ul className="text-sm text-gray-700 list-disc list-inside">
                    {aiAnalysis.corrective_actions?.map((action: string, i: number) => (
                      <li key={i}>{action}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
            >
              Tạo Sự Cố
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Số Người Bị Ảnh Hưởng
              </label>
              <input
                type="number"
                name="affectedPeople"
                value={formData.affectedPeople}
                onChange={handleChange}
                min="0"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mô Tả Chi Tiết Sự Cố <span className="text-red-500">*</span>
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="Mô tả chi tiết về sự cố, nguyên nhân, hậu quả..."
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">{errors.description}</p>
            )}
          </div>

          {/* Reporter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Người Báo Cáo <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="reporter"
              value={formData.reporter}
              onChange={handleChange}
              placeholder="Nhập tên người báo cáo"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent ${
                errors.reporter ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.reporter && (
              <p className="text-red-500 text-sm mt-1">{errors.reporter}</p>
            )}
          </div>

          {/* Corrective Action */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Hành Động Khắc Phục Đề Xuất
            </label>
            <textarea
              name="correctiveAction"
              value={formData.correctiveAction}
              onChange={handleChange}
              rows={3}
              placeholder="Mô tả hành động khắc phục đề xuất..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          {/* Attachments */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tệp Đính Kèm (Ảnh, Video, Tài Liệu)
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-emerald-500 transition-colors cursor-pointer">
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">Kéo thả tệp hoặc nhấp để chọn</p>
              <p className="text-xs text-gray-500 mt-1">Hỗ trợ: JPG, PNG, PDF, MP4</p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
            >
              Báo Cáo Sự Cố
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
