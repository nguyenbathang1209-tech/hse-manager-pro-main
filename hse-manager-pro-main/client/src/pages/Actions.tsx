import React, { useState } from 'react';
import { Header } from '@/components/Header';
import { ActionManagement } from '@/components/ActionManagement';
import { Plus } from 'lucide-react';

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

  const handleUpdate = (updatedAction: Action) => {
    setActions(prev => prev.map(a => a.id === updatedAction.id ? updatedAction : a));
  };

  const handleDelete = (id: string) => {
    setActions(prev => prev.filter(a => a.id !== id));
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
          <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium">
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
    </div>
  );
}
