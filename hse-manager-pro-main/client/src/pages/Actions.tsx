import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { ActionManagement } from '@/components/ActionManagement';
import { Plus, X, Upload, AlertCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface Action {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  deadline: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  relatedIncident?: string;
  relatedRisk?: string;
}

interface FormData {
  title: string;
  description: string;
  assignedTo: string;
  deadline: string;
  priority: 'high' | 'medium' | 'low';
  relatedIncident?: string;
  relatedRisk?: string;
  file?: File;
}

export default function Actions() {
  const [actions, setActions] = useState<Action[]>([
    {
      id: 'ACT001',
      title: 'Thanh tra Khu vực A',
      description: 'Thực hiện thanh tra toàn diện khu vực A để kiểm tra các điều kiện an toàn',
      assignedTo: 'Nguyễn Văn A',
      deadline: '2025-03-25',
      priority: 'high',
      status: 'pending',
      relatedRisk: 'RSK001',
    },
    {
      id: 'ACT002',
      title: 'Xác nhận hành động khắc phục INC001',
      description: 'Kiểm tra xem hành động khắc phục cho sự cố INC001 đã hoàn thành',
      assignedTo: 'Trần Thị B',
      deadline: '2025-03-24',
      priority: 'high',
      status: 'in_progress',
      relatedIncident: 'INC001',
    },
    {
      id: 'ACT003',
      title: 'Đào tạo HSE cho nhân viên mới',
      description: 'Tổ chức khóa đào tạo HSE cơ bản cho 15 nhân viên mới',
      assignedTo: 'Lê Văn C',
      deadline: '2025-03-28',
      priority: 'medium',
      status: 'pending',
    },
    {
      id: 'ACT004',
      title: 'Cập nhật SOP Khu vực B',
      description: 'Cập nhật SOP cho khu vực B theo yêu cầu của Ban lãnh đạo',
      assignedTo: 'Phạm Thị D',
      deadline: '2025-03-20',
      priority: 'medium',
      status: 'overdue',
    },
    {
      id: 'ACT005',
      title: 'Họp đánh giá rủi ro tháng 3',
      description: 'Tổ chức họp đánh giá lại rủi ro cho toàn công ty',
      assignedTo: 'Nguyễn Văn A',
      deadline: '2025-03-26',
      priority: 'high',
      status: 'pending',
    },
    {
      id: 'ACT006',
      title: 'Kiểm tra thiết bị bảo vệ cá nhân',
      description: 'Kiểm tra tình trạng thiết bị bảo vệ cá nhân tại khu vực sản xuất',
      assignedTo: 'Trần Thị B',
      deadline: '2025-03-22',
      priority: 'medium',
      status: 'completed',
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  // ✅ FIXED: Move useMutation to component level (outside event handler)
  const createMutation = trpc.actions.create.useMutation();
  
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    assignedTo: '',
    deadline: '',
    priority: 'medium',
  });

  const handleUpdate = (updatedAction: Action) => {
    setActions(prev => prev.map(a => a.id === updatedAction.id ? updatedAction : a));
  };

  const handleDelete = (id: string) => {
    setActions(prev => prev.filter(a => a.id !== id));
  };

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
      // Validate required fields
      if (!formData.title || !formData.assignedTo || !formData.deadline) {
        setError('Vui lòng điền đầy đủ các trường bắt buộc');
        setIsSubmitting(false);
        return;
      }

      console.log("[Actions] 🚀 Form submit:", formData);

      // STEP 1: Get user ID for assignedTo (simple mapping for demo)
      const userMap: Record<string, number> = {
        'Nguyễn Văn A': 1,
        'Trần Thị B': 2,
        'Lê Văn C': 3,
        'Phạm Thị D': 4,
      };
      const assignedToId = userMap[formData.assignedTo] || 1;

      // STEP 2: Call tRPC to create action in DB and get ID
      console.log("[Actions] 📤 Calling tRPC create...", {
        title: formData.title,
        assignedTo: assignedToId,
        deadline: formData.deadline,
      });

      // ✅ Use the mutation that's already defined at component level
      createMutation.mutate(
        {
          code: `ACT${Date.now()}`, // Generate unique code
          title: formData.title,
          description: formData.description,
          source: 'other',
          assignedTo: assignedToId,
          dueDate: new Date(formData.deadline),
          priority: formData.priority,
        },
        {
          onSuccess: async (result) => {
            console.log("[Actions] ✅ Action created in DB:", result);
            
            const newAction = result as any;
            const actionId = newAction?.id;

            if (!actionId) {
              setError('Không thể tạo hành động - ID trống');
              setIsSubmitting(false);
              return;
            }

            console.log("[Actions] ✅ Action created with ID:", actionId);

            // STEP 3: If file selected, upload it with correct ID
            if (selectedFile) {
              try {
                console.log("[Actions] 📤 Uploading file...", {
                  fileName: selectedFile.name,
                  moduleType: 'action',
                  moduleId: actionId,
                });

                const uploadFormData = new FormData();
                uploadFormData.append('file', selectedFile);
                uploadFormData.append('moduleType', 'action');
                uploadFormData.append('moduleId', String(actionId));

                const uploadResponse = await fetch('/api/upload', {
                  method: 'POST',
                  body: uploadFormData,
                });

                if (!uploadResponse.ok) {
                  const errorData = await uploadResponse.json();
                  console.error("[Actions] ❌ Upload failed:", errorData);
                  throw new Error(`Upload file thất bại: ${errorData.error}`);
                }

                const uploadResult = await uploadResponse.json();
                console.log("[Actions] ✅ File uploaded:", uploadResult);
              } catch (uploadError) {
                console.error("[Actions] ❌ Upload error:", uploadError);
                console.warn("[Actions] ⚠️ File upload failed but action was created");
              }
            }

            // STEP 4: Add to local list for instant UI update
            const displayAction: Action = {
              id: String(actionId),
              ...formData,
              status: 'pending',
            };

            setActions(prev => [displayAction, ...prev]);
            console.log("[Actions] ✅ Local state updated");

            // STEP 5: Reset form
            setFormData({
              title: '',
              description: '',
              assignedTo: '',
              deadline: '',
            });
            setSelectedFile(null);
            setFilePreview(null);
            setShowForm(false);

            console.log("[Actions] ✅ Form reset, hành động được tạo thành công");
            setIsSubmitting(false);
          },
          onError: (error) => {
            const message = error instanceof Error ? error.message : 'Lỗi khi tạo hành động';
            setError(message);
            console.error("[Actions] ❌ API error:", error);
            setIsSubmitting(false);
          },
        }
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Lỗi khi xác nhận dữ liệu';
      setError(message);
      console.error('[Actions] ❌ Validation error:', err);
      setIsSubmitting(false);
    }
  };

  const stats = {
    total: actions.length,
    pending: actions.filter(a => a.status === 'pending').length,
    inProgress: actions.filter(a => a.status === 'in_progress').length,
    completed: actions.filter(a => a.status === 'completed').length,
    overdue: actions.filter(a => a.status === 'overdue').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Quản Lý Hành Động"
        description="Theo dõi và quản lý các hành động khắc phục, cải thiện từ sự cố, rủi ro"
      />

      <main className="p-8 max-w-7xl mx-auto">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Tổng Hành Động</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Chờ Xử Lý</p>
            <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Đang Thực Hiện</p>
            <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Hoàn Thành</p>
            <p className="text-2xl font-bold text-emerald-600">{stats.completed}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Quá Hạn</p>
            <p className="text-2xl font-bold text-red-600">{stats.overdue}</p>
          </div>
        </div>

        {/* Action Button */}
        <div className="mb-6">
          <button 
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            Tạo Hành Động Mới
          </button>
        </div>

        {/* Actions List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <ActionManagement
            actions={actions}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        </div>
      </main>

      {/* Create Action Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Tạo Hành Động Mới</h2>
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
                  Tiêu Đề *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  disabled={isSubmitting}
                  placeholder="Nhập tiêu đề hành động"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mô Tả
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  disabled={isSubmitting}
                  placeholder="Nhập mô tả chi tiết về hành động"
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Người Phụ Trách *
                  </label>
                  <input
                    type="text"
                    name="assignedTo"
                    value={formData.assignedTo}
                    onChange={handleFormChange}
                    disabled={isSubmitting}
                    placeholder="Nhập tên người phụ trách"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hạn Chót *
                  </label>
                  <input
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleFormChange}
                    disabled={isSubmitting}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ưu Tiên
                  </label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleFormChange}
                    disabled={isSubmitting}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                  >
                    <option value="low">Thấp</option>
                    <option value="medium">Trung Bình</option>
                    <option value="high">Cao</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sự Cố Liên Quan
                  </label>
                  <input
                    type="text"
                    name="relatedIncident"
                    value={formData.relatedIncident || ''}
                    onChange={handleFormChange}
                    disabled={isSubmitting}
                    placeholder="VD: INC001"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rủi Ro Liên Quan
                </label>
                <input
                  type="text"
                  name="relatedRisk"
                  value={formData.relatedRisk || ''}
                  onChange={handleFormChange}
                  disabled={isSubmitting}
                  placeholder="VD: RSK001"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:bg-gray-100"
                />
              </div>

              {/* File Upload Section */}
              <div className="border-t pt-4">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Upload File (Tùy chọn)
                </label>
                <div className="relative">
                  <input
                    type="file"
                    onChange={handleFileChange}
                    disabled={isSubmitting}
                    accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                    className="hidden"
                    id="file-input"
                  />
                  <label
                    htmlFor="file-input"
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
                  {isSubmitting ? 'Đang xử lý...' : 'Tạo Hành Động'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

interface Action {
  id: string;
  title: string;
  description: string;
  assignedTo: string;
  deadline: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  relatedIncident?: string;
  relatedRisk?: string;
}

interface FormData {
  title: string;
  description: string;
  assignedTo: string;
  deadline: string;
  priority: 'high' | 'medium' | 'low';
  relatedIncident?: string;
  relatedRisk?: string;
}

export default function Actions() {
  const [actions, setActions] = useState<Action[]>([
    {
      id: 'ACT001',
      title: 'Thanh tra Khu vực A',
      description: 'Thực hiện thanh tra toàn diện khu vực A để kiểm tra các điều kiện an toàn',
      assignedTo: 'Nguyễn Văn A',
      deadline: '2025-03-25',
      priority: 'high',
      status: 'pending',
      relatedRisk: 'RSK001',
    },
    {
      id: 'ACT002',
      title: 'Xác nhận hành động khắc phục INC001',
      description: 'Kiểm tra xem hành động khắc phục cho sự cố INC001 đã hoàn thành',
      assignedTo: 'Trần Thị B',
      deadline: '2025-03-24',
      priority: 'high',
      status: 'in_progress',
      relatedIncident: 'INC001',
    },
    {
      id: 'ACT003',
      title: 'Đào tạo HSE cho nhân viên mới',
      description: 'Tổ chức khóa đào tạo HSE cơ bản cho 15 nhân viên mới',
      assignedTo: 'Lê Văn C',
      deadline: '2025-03-28',
      priority: 'medium',
      status: 'pending',
    },
    {
      id: 'ACT004',
      title: 'Cập nhật SOP Khu vực B',
      description: 'Cập nhật SOP cho khu vực B theo yêu cầu của Ban lãnh đạo',
      assignedTo: 'Phạm Thị D',
      deadline: '2025-03-20',
      priority: 'medium',
      status: 'overdue',
    },
    {
      id: 'ACT005',
      title: 'Họp đánh giá rủi ro tháng 3',
      description: 'Tổ chức họp đánh giá lại rủi ro cho toàn công ty',
      assignedTo: 'Nguyễn Văn A',
      deadline: '2025-03-26',
      priority: 'high',
      status: 'pending',
    },
    {
      id: 'ACT006',
      title: 'Kiểm tra thiết bị bảo vệ cá nhân',
      description: 'Kiểm tra tình trạng thiết bị bảo vệ cá nhân tại khu vực sản xuất',
      assignedTo: 'Trần Thị B',
      deadline: '2025-03-22',
      priority: 'medium',
      status: 'completed',
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    assignedTo: '',
    deadline: '',
    priority: 'medium',
  });

  const handleUpdate = (updatedAction: Action) => {
    setActions(prev => prev.map(a => a.id === updatedAction.id ? updatedAction : a));
  };

  const handleDelete = (id: string) => {
    setActions(prev => prev.filter(a => a.id !== id));
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generate new ID
    const newId = `ACT${String(actions.length + 1).padStart(3, '0')}`;
    
    const newAction: Action = {
      id: newId,
      ...formData,
      status: 'pending',
    };

    setActions(prev => [newAction, ...prev]);
    setFormData({
      title: '',
      description: '',
      assignedTo: '',
      deadline: '',
      priority: 'medium',
    });
    setShowForm(false);
  };

  const stats = {
    total: actions.length,
    pending: actions.filter(a => a.status === 'pending').length,
    inProgress: actions.filter(a => a.status === 'in_progress').length,
    completed: actions.filter(a => a.status === 'completed').length,
    overdue: actions.filter(a => a.status === 'overdue').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Quản Lý Hành Động"
        description="Theo dõi và quản lý các hành động khắc phục, cải thiện từ sự cố, rủi ro"
      />

      <main className="p-8 max-w-7xl mx-auto">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Tổng Hành Động</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Chờ Xử Lý</p>
            <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Đang Thực Hiện</p>
            <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Hoàn Thành</p>
            <p className="text-2xl font-bold text-emerald-600">{stats.completed}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <p className="text-sm text-gray-600">Quá Hạn</p>
            <p className="text-2xl font-bold text-red-600">{stats.overdue}</p>
          </div>
        </div>

        {/* Action Button */}
        <div className="mb-6">
          <button 
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            Tạo Hành Động Mới
          </button>
        </div>

        {/* Actions List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <ActionManagement
            actions={actions}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        </div>
      </main>

      {/* Create Action Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Tạo Hành Động Mới</h2>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tiêu Đề *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  required
                  placeholder="Nhập tiêu đề hành động"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mô Tả
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="Nhập mô tả chi tiết về hành động"
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Người Phụ Trách *
                  </label>
                  <input
                    type="text"
                    name="assignedTo"
                    value={formData.assignedTo}
                    onChange={handleFormChange}
                    required
                    placeholder="Nhập tên người phụ trách"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hạn Chót *
                  </label>
                  <input
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleFormChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ưu Tiên
                  </label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleFormChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="low">Thấp</option>
                    <option value="medium">Trung Bình</option>
                    <option value="high">Cao</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sự Cố Liên Quan
                  </label>
                  <input
                    type="text"
                    name="relatedIncident"
                    value={formData.relatedIncident || ''}
                    onChange={handleFormChange}
                    placeholder="VD: INC001"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Rủi Ro Liên Quan
                </label>
                <input
                  type="text"
                  name="relatedRisk"
                  value={formData.relatedRisk || ''}
                  onChange={handleFormChange}
                  placeholder="VD: RSK001"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                >
                  Tạo Hành Động
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
