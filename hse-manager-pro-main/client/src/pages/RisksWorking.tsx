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
import { AlertTriangle, Plus, Trash2, Edit2, Loader2, Grid3x3 } from "lucide-react";
import { toast } from "sonner";

type RiskLevel = "low" | "medium" | "high" | "very_high";

export default function RisksWorking() {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showMatrix, setShowMatrix] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    hazard: "",
    location: "",
    activity: "",
    likelihood: 3,
    severity: 3,
  });

  // Queries
  const { data: risks, isLoading, refetch } = trpc.risks.list.useQuery();
  const createMutation = trpc.risks.create.useMutation();
  const updateMutation = trpc.risks.update.useMutation();
  const deleteMutation = trpc.risks.delete.useMutation();

  // Generate unique risk code
  const generateCode = () => {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `RISK-${timestamp}-${random}`;
  };

  // Calculate risk level
  const calculateRiskLevel = (likelihood: number, severity: number): RiskLevel => {
    const score = likelihood * severity;
    if (score <= 4) return "low";
    if (score <= 9) return "medium";
    if (score <= 16) return "high";
    return "very_high";
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.hazard.trim()) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    try {
      if (editingId) {
        await updateMutation.mutateAsync({
          id: editingId,
          title: formData.title,
          description: formData.description,
          likelihood: formData.likelihood,
          severity: formData.severity,
        });
        toast.success("Cập nhật rủi ro thành công");
        setEditingId(null);
      } else {
        const code = generateCode();

        await createMutation.mutateAsync({
          code,
          title: formData.title,
          description: formData.description || undefined,
          hazard: formData.hazard,
          location: formData.location || undefined,
          activity: formData.activity || undefined,
          likelihood: formData.likelihood,
          severity: formData.severity,
        });
        toast.success("Tạo rủi ro mới thành công");
      }

      // Reset form
      setFormData({
        title: "",
        description: "",
        hazard: "",
        location: "",
        activity: "",
        likelihood: 3,
        severity: 3,
      });
      setOpen(false);

      // Refetch risks
      refetch();
    } catch (error) {
      console.error("Error:", error);
      toast.error("Lỗi: Không thể lưu rủi ro");
    }
  };

  // Handle delete
  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa rủi ro này?")) return;

    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Xóa rủi ro thành công");
      refetch();
    } catch (error) {
      console.error("Error:", error);
      toast.error("Lỗi: Không thể xóa rủi ro");
    }
  };

  // Handle edit
  const handleEdit = (risk: any) => {
    setFormData({
      title: risk.title,
      description: risk.description || "",
      hazard: risk.hazard,
      location: risk.location || "",
      activity: risk.activity || "",
      likelihood: risk.likelihood,
      severity: risk.severity,
    });
    setEditingId(risk.id);
    setOpen(true);
  };

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "very_high":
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

  const getRiskLevelLabel = (riskLevel: string) => {
    const labels: Record<string, string> = {
      "very_high": "Rất Cao",
      "high": "Cao",
      "medium": "Trung Bình",
      "low": "Thấp",
    };
    return labels[riskLevel] || riskLevel;
  };

  // 5x5 Risk Matrix
  const RiskMatrix = () => (
    <div className="bg-white p-6 rounded-lg border">
      <h3 className="font-semibold mb-4">Ma Trận Rủi Ro 5x5</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr>
              <th className="border p-2 bg-gray-100">Khả Năng / Mức Độ</th>
              {[1, 2, 3, 4, 5].map((s) => (
                <th key={s} className="border p-2 bg-gray-100 w-16">
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[5, 4, 3, 2, 1].map((l) => (
              <tr key={l}>
                <td className="border p-2 bg-gray-100 font-semibold">{l}</td>
                {[1, 2, 3, 4, 5].map((s) => {
                  const score = l * s;
                  let bgColor = "bg-green-100";
                  if (score > 16) bgColor = "bg-red-100";
                  else if (score > 9) bgColor = "bg-orange-100";
                  else if (score > 4) bgColor = "bg-yellow-100";

                  return (
                    <td key={`${l}-${s}`} className={`border p-2 text-center font-semibold ${bgColor}`}>
                      {score}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-100 border border-green-300" />
          <span>Thấp (1-4)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-100 border border-yellow-300" />
          <span>Trung Bình (5-9)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange-100 border border-orange-300" />
          <span>Cao (10-16)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-100 border border-red-300" />
          <span>Rất Cao (17-25)</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản Lý Rủi Ro</h1>
          <p className="text-gray-600 mt-2">Đánh giá, theo dõi và kiểm soát rủi ro HSE</p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowMatrix(!showMatrix)}
            className="gap-2"
          >
            <Grid3x3 className="w-4 h-4" />
            {showMatrix ? "Ẩn" : "Hiện"} Ma Trận
          </Button>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditingId(null);
                  setFormData({
                    title: "",
                    description: "",
                    hazard: "",
                    location: "",
                    activity: "",
                    likelihood: 3,
                    severity: 3,
                  });
                }}
                className="gap-2"
              >
                <Plus className="w-4 h-4" />
                Thêm Rủi Ro Mới
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingId ? "Cập Nhật Rủi Ro" : "Thêm Rủi Ro Mới"}</DialogTitle>
                <DialogDescription>
                  Điền thông tin chi tiết về rủi ro để đánh giá mức độ ảnh hưởng
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Tiêu Đề *</label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ví dụ: Ngã từ độ cao"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Mối Nguy Hiểm *</label>
                  <Input
                    value={formData.hazard}
                    onChange={(e) => setFormData({ ...formData, hazard: e.target.value })}
                    placeholder="Ví dụ: Không có hàng rào bảo vệ"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Mô Tả</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Mô tả chi tiết về rủi ro..."
                    rows={2}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Địa Điểm</label>
                  <Input
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Ví dụ: Khu vực sản xuất A"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium">Hoạt Động</label>
                  <Input
                    value={formData.activity}
                    onChange={(e) => setFormData({ ...formData, activity: e.target.value })}
                    placeholder="Ví dụ: Lắp ráp sản phẩm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">
                      Khả Năng Xảy Ra: {formData.likelihood}
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={formData.likelihood}
                      onChange={(e) => setFormData({ ...formData, likelihood: parseInt(e.target.value) })}
                      className="w-full"
                    />
                    <div className="text-xs text-gray-600 mt-1">
                      {formData.likelihood === 1 && "Rất hiếm"}
                      {formData.likelihood === 2 && "Hiếm"}
                      {formData.likelihood === 3 && "Trung bình"}
                      {formData.likelihood === 4 && "Thường xuyên"}
                      {formData.likelihood === 5 && "Rất thường xuyên"}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium">
                      Mức Độ Ảnh Hưởng: {formData.severity}
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="5"
                      value={formData.severity}
                      onChange={(e) => setFormData({ ...formData, severity: parseInt(e.target.value) })}
                      className="w-full"
                    />
                    <div className="text-xs text-gray-600 mt-1">
                      {formData.severity === 1 && "Rất nhẹ"}
                      {formData.severity === 2 && "Nhẹ"}
                      {formData.severity === 3 && "Trung bình"}
                      {formData.severity === 4 && "Nặng"}
                      {formData.severity === 5 && "Rất nặng"}
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 p-3 rounded text-sm">
                  <p className="font-semibold">
                    Điểm Rủi Ro: {formData.likelihood * formData.severity}
                  </p>
                  <p className="text-gray-600">
                    Mức Độ: {getRiskLevelLabel(calculateRiskLevel(formData.likelihood, formData.severity))}
                  </p>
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
                      "Lưu Rủi Ro"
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
      </div>

      {/* Risk Matrix */}
      {showMatrix && <RiskMatrix />}

      {/* Risks List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      ) : risks && risks.length > 0 ? (
        <div className="grid gap-4">
          {risks.map((risk: any) => (
            <Card key={risk.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-500" />
                      {risk.title}
                    </CardTitle>
                    <CardDescription className="mt-1">{risk.code}</CardDescription>
                    {risk.description && (
                      <p className="text-sm text-gray-600 mt-2">{risk.description}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(risk)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(risk.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Badge className={getRiskLevelColor(risk.riskLevel)}>
                    {getRiskLevelLabel(risk.riskLevel)}
                  </Badge>
                  <Badge variant="secondary">{risk.status}</Badge>
                  {risk.location && <Badge variant="outline">{risk.location}</Badge>}
                </div>

                <div className="grid grid-cols-3 gap-4 text-sm bg-gray-50 p-3 rounded">
                  <div>
                    <span className="text-gray-600">Mối Nguy:</span>
                    <p className="font-medium">{risk.hazard}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Điểm Rủi Ro:</span>
                    <p className="font-medium">{risk.initialRiskScore}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Khả Năng × Mức Độ:</span>
                    <p className="font-medium">
                      {risk.likelihood} × {risk.severity}
                    </p>
                  </div>
                </div>

                {risk.activity && (
                  <div className="text-sm">
                    <span className="text-gray-600">Hoạt Động:</span> {risk.activity}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <AlertTriangle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">Chưa có rủi ro nào được đánh giá</p>
            <p className="text-sm text-gray-500 mt-2">Bắt đầu bằng cách thêm rủi ro mới</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
