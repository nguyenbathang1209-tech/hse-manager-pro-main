import React, { useState } from 'react';
import { CheckCircle2, Clock, AlertCircle, Trash2, Edit2 } from 'lucide-react';
import { Badge } from './Badge';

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

interface ActionManagementProps {
  actions: Action[];
  onUpdate?: (action: Action) => void;
  onDelete?: (id: string) => void;
}

export const ActionManagement: React.FC<ActionManagementProps> = ({
  actions,
  onUpdate,
  onDelete,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed' | 'overdue'>('all');
  const [editingId, setEditingId] = useState<string | null>(null);

  const filteredActions = actions.filter(action => {
    if (filter === 'all') return true;
    return action.status === filter;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
      case 'in_progress':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case 'overdue':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Chờ xử lý';
      case 'in_progress':
        return 'Đang thực hiện';
      case 'completed':
        return 'Đã hoàn thành';
      case 'overdue':
        return 'Quá hạn';
      default:
        return status;
    }
  };

  const isOverdue = (deadline: string, status: string) => {
    if (status === 'completed') return false;
    return new Date(deadline) < new Date();
  };

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {(['all', 'pending', 'in_progress', 'completed', 'overdue'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              filter === tab
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab === 'all' ? 'Tất Cả' : 
             tab === 'pending' ? 'Chờ Xử Lý' :
             tab === 'in_progress' ? 'Đang Thực Hiện' :
             tab === 'completed' ? 'Hoàn Thành' :
             'Quá Hạn'}
            <span className="ml-2 text-xs bg-gray-100 px-2 py-1 rounded-full">
              {actions.filter(a => filter === 'all' ? true : a.status === filter).length}
            </span>
          </button>
        ))}
      </div>

      {/* Actions List */}
      <div className="space-y-3">
        {filteredActions.length > 0 ? (
          filteredActions.map(action => (
            <div
              key={action.id}
              className={`border rounded-lg p-4 hover:shadow-md transition-shadow ${
                isOverdue(action.deadline, action.status)
                  ? 'border-red-200 bg-red-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Status Icon */}
                <div className="flex-shrink-0 mt-1">
                  {getStatusIcon(action.status)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{action.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{action.description}</p>

                      {/* Metadata */}
                      <div className="flex flex-wrap gap-2 mt-3">
                        <Badge
                          variant={action.status === 'completed' ? 'success' : 
                                  action.status === 'in_progress' ? 'info' :
                                  action.status === 'overdue' ? 'danger' : 'warning'}
                          size="sm"
                        >
                          {getStatusLabel(action.status)}
                        </Badge>
                        <Badge
                          variant={action.priority === 'high' ? 'danger' :
                                  action.priority === 'medium' ? 'warning' : 'info'}
                          size="sm"
                        >
                          {action.priority === 'high' ? 'Ưu tiên Cao' :
                           action.priority === 'medium' ? 'Ưu tiên Trung' : 'Ưu tiên Thấp'}
                        </Badge>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          Giao cho: {action.assignedTo}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${
                          isOverdue(action.deadline, action.status)
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          Hạn: {new Date(action.deadline).toLocaleDateString('vi-VN')}
                        </span>
                      </div>

                      {/* Related Items */}
                      {(action.relatedIncident || action.relatedRisk) && (
                        <div className="text-xs text-gray-500 mt-2">
                          {action.relatedIncident && <span>Sự cố: {action.relatedIncident}</span>}
                          {action.relatedIncident && action.relatedRisk && <span> | </span>}
                          {action.relatedRisk && <span>Rủi ro: {action.relatedRisk}</span>}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 flex-shrink-0">
                      {action.status !== 'completed' && (
                        <button
                          onClick={() => {
                            if (onUpdate) {
                              onUpdate({
                                ...action,
                                status: action.status === 'pending' ? 'in_progress' : 'completed',
                              });
                            }
                          }}
                          className="p-2 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-colors"
                          title={action.status === 'pending' ? 'Bắt đầu' : 'Hoàn thành'}
                        >
                          <CheckCircle2 className="w-5 h-5" />
                        </button>
                      )}
                      <button
                        onClick={() => setEditingId(action.id)}
                        className="p-2 hover:bg-blue-100 text-blue-600 rounded-lg transition-colors"
                        title="Chỉnh sửa"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => {
                          if (onDelete && window.confirm('Bạn có chắc chắn muốn xóa hành động này?')) {
                            onDelete(action.id);
                          }
                        }}
                        className="p-2 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                        title="Xóa"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <CheckCircle2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Không có hành động nào</p>
          </div>
        )}
      </div>
    </div>
  );
};
