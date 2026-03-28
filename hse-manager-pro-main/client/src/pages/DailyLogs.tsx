import { useState, JSX } from 'react';
import { Header } from '@/components/Header';
import { trpc } from '@/lib/trpc';
import { Plus, Calendar, CheckCircle, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function DailyLogs() {
  const [showForm, setShowForm] = useState(false);
  const { data: logs, refetch } = trpc.dailyLogs.list.useQuery({ limit: 50 });

  const handleCreateLog = async (formData: any) => {
    try {
      await trpc.dailyLogs.create.mutate(formData);
      refetch();
      setShowForm(false);
    } catch (error) {
      console.error('Failed to create daily log:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        title="Nhật Ký HSE Hàng Ngày"
        description="Ghi nhận checklist và các hành vi/điều kiện không an toàn"
      />

      <main className="p-8 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Nhật Ký HSE</h1>
            <p className="text-gray-600">Quản lý checklist và ghi nhận hàng ngày</p>
          </div>
          <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Tạo Nhật Ký Mới
          </Button>
        </div>

        <div className="grid gap-6">
          {logs?.map((log: any) => (
            <div key={log.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <Calendar className="w-5 h-5 text-blue-500" />
                  <div>
                    <h3 className="font-semibold">
                      {new Date(log.date).toLocaleDateString('vi-VN')} - {log.shift}
                    </h3>
                    <p className="text-sm text-gray-600">{log.location}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {log.status === 'submitted' && <CheckCircle className="w-5 h-5 text-green-500" />}
                  {log.status === 'reviewed' && <CheckCircle className="w-5 h-5 text-blue-500" />}
                  <span className={`px-2 py-1 rounded text-sm ${
                    log.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                    log.status === 'submitted' ? 'bg-green-100 text-green-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {log.status}
                  </span>
                </div>
              </div>

              {log.checklistItems && (
                <div className="mb-4">
                  <h4 className="font-medium mb-2">Checklist:</h4>
                  <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded">
                    {log.checklistItems}
                  </div>
                </div>
              )}

              {(log.unsafeActs || log.unsafeConditions) && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    Vấn đề được ghi nhận:
                  </h4>
                  {log.unsafeActs && (
                    <div className="mb-2">
                      <span className="text-sm font-medium">Hành vi không an toàn:</span>
                      <div className="text-sm text-gray-700 bg-red-50 p-2 rounded mt-1">
                        {log.unsafeActs}
                      </div>
                    </div>
                  )}
                  {log.unsafeConditions && (
                    <div>
                      <span className="text-sm font-medium">Điều kiện không an toàn:</span>
                      <div className="text-sm text-gray-700 bg-red-50 p-2 rounded mt-1">
                        {log.unsafeConditions}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {(!logs || logs.length === 0) && (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có nhật ký nào</h3>
              <p className="text-gray-600 mb-4">Bắt đầu tạo nhật ký HSE hàng ngày để theo dõi hoạt động.</p>
              <Button onClick={() => setShowForm(true)}>
                Tạo Nhật Ký Đầu Tiên
              </Button>
            </div>
          )}
        </div>
      </main>

      {showForm && (
        <DailyLogForm
          onClose={() => setShowForm(false)}
          onSubmit={handleCreateLog}
        />
      )}
    </div>
  );
}

function DailyLogForm({ onClose, onSubmit }: { onClose: () => void; onSubmit: (data: any) => void }) {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    shift: 'morning' as const,
    location: '',
    checklistItems: '',
    unsafeActs: '',
    unsafeConditions: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <h2 className="text-xl font-bold">Tạo Nhật Ký HSE</h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Ngày</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Ca</label>
              <select
                name="shift"
                value={formData.shift}
                onChange={handleChange}
                className="w-full px-3 py-2 border rounded-lg"
              >
                <option value="morning">Sáng</option>
                <option value="afternoon">Chiều</option>
                <option value="night">Tối</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Địa điểm</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Khu vực làm việc"
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Checklist Hàng Ngày</label>
            <textarea
              name="checklistItems"
              value={formData.checklistItems}
              onChange={handleChange}
              rows={4}
              placeholder="Liệt kê các mục checklist đã kiểm tra..."
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Hành Vi Không An Toàn</label>
            <textarea
              name="unsafeActs"
              value={formData.unsafeActs}
              onChange={handleChange}
              rows={3}
              placeholder="Ghi nhận các hành vi không an toàn (nếu có)..."
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Điều Kiện Không An Toàn</label>
            <textarea
              name="unsafeConditions"
              value={formData.unsafeConditions}
              onChange={handleChange}
              rows={3}
              placeholder="Ghi nhận các điều kiện không an toàn (nếu có)..."
              className="w-full px-3 py-2 border rounded-lg"
            />
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button type="submit">
              Tạo Nhật Ký
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}