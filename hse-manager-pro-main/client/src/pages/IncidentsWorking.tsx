import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Plus, Trash2, Edit2, Loader2 } from "lucide-react";
import { toast } from "sonner";

type IncidentType = "near_miss" | "unsafe_act" | "unsafe_condition" | "incident" | "accident";
type SeverityLevel = "low" | "medium" | "high" | "critical";

export default function IncidentsWorking() {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "incident" as IncidentType,
    severity: "medium" as SeverityLevel,
    location: "",
    affectedPersons: 0,
    witnesses: "",
  });

  // Queries
  const { data: incidents, isLoading, refetch } = trpc.incidents.list.useQuery();
  const createMutation = trpc.incidents.create.useMutation();
  const updateMutation = trpc.incidents.update.useMutation();
  const deleteMutation = trpc.incidents.delete.useMutation();

  // Generate unique incident code
  const generateCode = () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `INC-${timestamp}-${random}`;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          title: formData.title,
          description: formData.description,
          severity: formData.severity,
        });
        toast.success("Cập nhật sự cố thành công");
        setEditingId(null);
      } else {
        const code = generateCode();
        await createMutation.mutateAsync({
          code,
          title: formData.title,
          description: formData.description,
          type: formData.type,
          severity: formData.severity,
          location: formData.location || undefined,
          affectedPersons: formData.affectedPersons,
          witnesses: formData.witnesses || undefined,
        });
        toast.success("Tạo sự cố mới thành công");
      }

      // Reset form
      setFormData({
        title: "",
        description: "",
        type: "incident",
        severity: "medium",
        location: "",
        affectedPersons: 0,
        witnesses: "",
      });
      setOpen(false);

      // Refetch incidents
      refetch();
    } catch (error) {
      console.error("Error:", error);
      toast.error("Lỗi: Không thể lưu sự cố");
    }
  };

  // Handle delete
  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa sự cố này?")) return;

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Xóa sự cố thành công");
      refetch();
    } catch (error) {
      console.error("Error:", error);
      toast.error("Lỗi: Không thể xóa sự cố");
    }
  };

  // Handle edit
  const handleEdit = (incident: any) => {
    setFormData({
      title: incident.title,
      description: incident.description || "",
      type: incident.type,
      severity: incident.severity,
      location: incident.location || "",
      affectedPersons: incident.affectedPersons || 0,
      witnesses: incident.witnesses || "",
    });
    setEditingId(incident.id);
    setOpen(true);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      "near_miss": "Gần như tai nạn",
      "unsafe_act": "Hành động không an toàn",
      "unsafe_condition": "Điều kiện không an toàn",
      "incident": "Sự cố",
      "accident": "Tai nạn",
    };
    return labels[type] || type;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản Lý Sự Cố</h1>
          <p className="text-gray-600 mt-2">Báo cáo, theo dõi và quản lý các sự cố HSE</p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setEditingId(null);
                setFormData({
                  title: "",
                  description: "",
                  type: "incident",
                  severity: "medium",
                  location: "",
                  affectedPersons: 0,
                  witnesses: "",
                });
              }}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Báo Cáo Sự Cố Mới
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingId ? "Cập Nhật Sự Cố" : "Báo Cáo Sự Cố Mới"}</DialogTitle>
              <DialogDescription>
                Điền thông tin chi tiết về sự cố để giúp chúng tôi xử lý nhanh chóng
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Tiêu đề *</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ví dụ: Ngã từ thang"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Mô tả chi tiết *</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Mô tả chi tiết về sự cố..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Loại Sự Cố</label>
                  <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v as IncidentType })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="near_miss">Gần như tai nạn</SelectItem>
                      <SelectItem value="unsafe_act">Hành động không an toàn</SelectItem>
                      <SelectItem value="unsafe_condition">Điều kiện không an toàn</SelectItem>
                      <SelectItem value="incident">Sự cố</SelectItem>
                      <SelectItem value="accident">Tai nạn</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Mức Độ</label>
                  <Select value={formData.severity} onValueChange={(v) => setFormData({ ...formData, severity: v as SeverityLevel })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Thấp</SelectItem>
                      <SelectItem value="medium">Trung bình</SelectItem>
                      <SelectItem value="high">Cao</SelectItem>
                      <SelectItem value="critical">Rất cao</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Địa điểm</label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Ví dụ: Khu vực sản xuất A"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Số Người Bị Ảnh Hưởng</label>
                <Input
                  type="number"
                  min="0"
                  value={formData.affectedPersons}
                  onChange={(e) => setFormData({ ...formData, affectedPersons: parseInt(e.target.value) || 0 })}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Nhân Chứng</label>
                <Input
                  value={formData.witnesses}
                  onChange={(e) => setFormData({ ...formData, witnesses: e.target.value })}
                  placeholder="Tên các nhân chứng (cách nhau bằng dấu phẩy)"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="flex-1"
                >
                  {createMutation.isPending || updateMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Đang lưu...
                    </>
                  ) : (
                    "Lưu Sự Cố"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="flex-1"
                >
                  Hủy
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Incidents List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      ) : incidents && incidents.length > 0 ? (
        <div className="grid gap-4">
          {incidents.map((incident: any) => (
            <Card key={incident.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-red-500" />
                      {incident.title}
                    </CardTitle>
                    <CardDescription className="mt-1">{incident.code}</CardDescription>
                    {incident.description && (
                      <p className="text-sm text-gray-600 mt-2">{incident.description}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(incident)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(incident.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Badge className={getSeverityColor(incident.severity)}>
                    {incident.severity.toUpperCase()}
                  </Badge>
                  <Badge variant="outline">{getTypeLabel(incident.type)}</Badge>
                  <Badge variant="secondary">{incident.status}</Badge>
                  {incident.location && <Badge variant="outline">{incident.location}</Badge>}
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  {incident.affectedPersons > 0 && (
                    <div>
                      <span className="text-gray-600">Người bị ảnh hưởng:</span> {incident.affectedPersons}
                    </div>
                  )}
                  {incident.witnesses && (
                    <div>
                      <span className="text-gray-600">Nhân chứng:</span> {incident.witnesses}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">Chưa có sự cố nào được báo cáo</p>
            <p className="text-sm text-gray-500 mt-2">Bắt đầu bằng cách báo cáo sự cố mới</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
