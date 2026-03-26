import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { toast } from "sonner";

type ActionStatus = "open" | "in_progress" | "overdue" | "closed";
type ActionPriority = "low" | "medium" | "high";

export default function ActionsProfessional() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assignedTo: 1,
    dueDate: "",
    priority: "medium" as ActionPriority,
    source: "incident" as "incident" | "risk" | "inspection" | "audit",
    sourceId: 0,
  });

  // Queries
  const { data: actions, refetch } = trpc.actions.list.useQuery();
  const createMutation = trpc.actions.create.useMutation();
  const updateMutation = trpc.actions.update.useMutation();
  const deleteMutation = trpc.actions.delete.useMutation();

  // Get status badge
  const getStatusBadge = (status: ActionStatus) => {
    const badges: Record<ActionStatus, { color: string; icon: any; label: string }> = {
      open: { color: "bg-blue-100 text-blue-700", icon: AlertCircle, label: "Mở" },
      in_progress: { color: "bg-yellow-100 text-yellow-700", icon: Clock, label: "Đang Thực Hiện" },
      overdue: { color: "bg-red-100 text-red-700", icon: AlertCircle, label: "Quá Hạn" },
      closed: { color: "bg-green-100 text-green-700", icon: CheckCircle, label: "Đã Đóng" },
    };
    return badges[status];
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.dueDate) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    try {
      const code = `ACT-${Date.now().toString(36).toUpperCase()}`;
      await createMutation.mutateAsync({
        code,
        title: formData.title,
        description: formData.description || undefined,
        assignedTo: formData.assignedTo,
        dueDate: new Date(formData.dueDate),
        priority: formData.priority,
        source: formData.source,
        sourceId: formData.sourceId || undefined,
      });

      toast.success("Tạo hành động khắc phục thành công");

      // Reset form
      setFormData({
        title: "",
        description: "",
        assignedTo: 1,
        dueDate: "",
        priority: "medium",
        source: "incident",
        sourceId: 0,
      });
      setShowForm(false);
      refetch();
    } catch (error) {
      toast.error("Lỗi khi tạo hành động khắc phục");
    }
  };

  // Update action status
  const handleStatusChange = async (id: number, newStatus: ActionStatus) => {
    try {
      await updateMutation.mutateAsync({ id, status: newStatus });
      toast.success("Cập nhật trạng thái thành công");
      refetch();
    } catch (error) {
      toast.error("Lỗi khi cập nhật trạng thái");
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Quản Lý Hành Động Khắc Phục</h1>
          <p className="text-gray-600 mt-1">Theo dõi và quản lý các hành động khắc phục từ sự cố, rủi ro và thanh tra</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} size="lg">
          <Plus className="w-4 h-4 mr-2" />
          Tạo Hành Động Mới
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <Card className="border-2 border-green-200">
          <CardHeader className="bg-green-50">
            <CardTitle>Tạo Hành Động Khắc Phục</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Tiêu Đề Hành Động *</label>
                <Input
                  placeholder="Mô tả hành động khắc phục"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Mô Tả Chi Tiết</label>
                <Textarea
                  placeholder="Mô tả chi tiết hành động cần thực hiện"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Người Chịu Trách Nhiệm</label>
                  <Input
                    type="number"
                    min="1"
                    value={formData.assignedTo}
                    onChange={(e) => setFormData({ ...formData, assignedTo: parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Hạn Chót *</label>
                  <Input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Mức Độ Ưu Tiên</label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value: any) => setFormData({ ...formData, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Thấp</SelectItem>
                      <SelectItem value="medium">Trung Bình</SelectItem>
                      <SelectItem value="high">Cao</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Nguồn</label>
                  <Select
                    value={formData.source}
                    onValueChange={(value: any) => setFormData({ ...formData, source: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="incident">Sự Cố</SelectItem>
                      <SelectItem value="risk">Rủi Ro</SelectItem>
                      <SelectItem value="inspection">Thanh Tra</SelectItem>
                      <SelectItem value="audit">Kiểm Toán</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex gap-3">
                <Button type="submit" disabled={createMutation.isPending} size="lg">
                  {createMutation.isPending ? "Đang Lưu..." : "Tạo Hành Động"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    setShowForm(false);
                    setFormData({
                      title: "",
                      description: "",
                      assignedTo: 1,
                      dueDate: "",
                      priority: "medium",
                      source: "incident",
                      sourceId: 0,
                    });
                  }}
                >
                  Hủy
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Actions List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Danh Sách Hành Động</h2>
        {!actions?.length ? (
          <Card>
            <CardContent className="pt-6 text-center text-gray-500">
              Chưa có hành động khắc phục nào
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {actions?.map((action: any) => {
              const statusBadge = getStatusBadge(action.status);
              const StatusIcon = statusBadge.icon;

              return (
                <Card key={action.id}>
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg">{action.title}</h3>
                          <Badge className={statusBadge.color}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {statusBadge.label}
                          </Badge>
                          <Badge variant={action.priority === "high" ? "destructive" : "secondary"}>
                            {action.priority === "high" ? "Cao" : action.priority === "medium" ? "Trung Bình" : "Thấp"}
                          </Badge>
                        </div>
                        {action.description && (
                          <p className="text-sm text-gray-600 mb-2">{action.description}</p>
                        )}
                        <div className="flex gap-4 text-xs text-gray-500">
                          <span>📅 Hạn: {new Date(action.dueDate).toLocaleDateString("vi-VN")}</span>
                          {action.source && <span>📌 Từ: {action.source}</span>}
                        </div>
                      </div>
                      <div className="flex gap-2 flex-col">
                        {action.status !== "closed" && (
                          <Select
                            value={action.status}
                            onValueChange={(value: any) => handleStatusChange(action.id, value)}
                          >
                            <SelectTrigger className="w-40">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="open">Mở</SelectItem>
                              <SelectItem value="in_progress">Đang Thực Hiện</SelectItem>
                              <SelectItem value="overdue">Quá Hạn</SelectItem>
                              <SelectItem value="closed">Đã Đóng</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => deleteMutation.mutate({ id: action.id })}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
