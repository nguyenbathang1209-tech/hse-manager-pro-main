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
import { Plus, Trash2, Upload, FileText, X } from "lucide-react";
import { toast } from "sonner";

interface FileUpload {
  name: string;
  size: number;
  type: string;
  url?: string;
}

const RISK_MATRIX = {
  likelihood: ["Rất Hiếm", "Hiếm", "Có Thể", "Thường Xuyên", "Rất Thường Xuyên"],
  severity: ["Không Đáng Kể", "Nhẹ", "Trung Bình", "Nặng", "Rất Nặng"],
};

export default function RisksProfessional() {
  const [showForm, setShowForm] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<FileUpload[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    hazardDescription: "",
    location: "",
    activity: "",
    likelihood: 1,
    severity: 1,
    controlMeasures: "",
    residualRisk: "",
  });

  // Queries
  const { data: risks, refetch } = trpc.risks.list.useQuery();
  const createMutation = trpc.risks.create.useMutation();
  const deleteMutation = trpc.risks.delete.useMutation();

  // Calculate risk score
  const riskScore = formData.likelihood * formData.severity;
  const getRiskLevel = (score: number) => {
    if (score <= 3) return { level: "Thấp", color: "bg-green-100 text-green-700" };
    if (score <= 9) return { level: "Trung Bình", color: "bg-yellow-100 text-yellow-700" };
    if (score <= 15) return { level: "Cao", color: "bg-orange-100 text-orange-700" };
    return { level: "Rất Cao", color: "bg-red-100 text-red-700" };
  };

  const riskLevel = getRiskLevel(riskScore);

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`File ${file.name} quá lớn (max 10MB)`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const newFile: FileUpload = {
          name: file.name,
          size: file.size,
          type: file.type,
          url: event.target?.result as string,
        };
        setUploadedFiles([...uploadedFiles, newFile]);
        toast.success(`Tải lên ${file.name} thành công`);
      };
      reader.readAsDataURL(file);
    });
  };

  // Remove uploaded file
  const removeFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.hazardDescription.trim()) {
      toast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    try {
      const code = `RISK-${Date.now().toString(36).toUpperCase()}`;
      await createMutation.mutateAsync({
        code,
        title: formData.title,
        hazard: formData.hazardDescription,
        location: formData.location || undefined,
        likelihood: formData.likelihood,
        severity: formData.severity,
        controlMeasures: formData.controlMeasures || undefined,
      });

      toast.success("Tạo đánh giá rủi ro thành công");

      // Reset form
      setFormData({
        title: "",
        hazardDescription: "",
        location: "",
        activity: "",
        likelihood: 1,
        severity: 1,
        controlMeasures: "",
        residualRisk: "",
      });
      setUploadedFiles([]);
      setShowForm(false);
      refetch();
    } catch (error) {
      toast.error("Lỗi khi tạo đánh giá rủi ro");
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Quản Lý Rủi Ro</h1>
          <p className="text-gray-600 mt-1">Đánh giá và kiểm soát rủi ro HSE theo ma trận 5x5</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} size="lg">
          <Plus className="w-4 h-4 mr-2" />
          Đánh Giá Rủi Ro Mới
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <Card className="border-2 border-orange-200">
          <CardHeader className="bg-orange-50">
            <CardTitle>Đánh Giá Rủi Ro HSE - Mẫu Chuyên Nghiệp</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* A. HAZARD INFORMATION */}
              <div className="space-y-4 pb-6 border-b">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <span className="bg-orange-600 text-white w-6 h-6 rounded flex items-center justify-center text-sm">A</span>
                  Thông Tin Mối Nguy Hiểm
                </h2>

                <div>
                  <label className="block text-sm font-medium mb-2">Tiêu Đề Rủi Ro *</label>
                  <Input
                    placeholder="Mô tả ngắn gọn rủi ro"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Mô Tả Mối Nguy Hiểm *</label>
                  <Textarea
                    placeholder="Mô tả chi tiết mối nguy hiểm"
                    value={formData.hazardDescription}
                    onChange={(e) => setFormData({ ...formData, hazardDescription: e.target.value })}
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Địa Điểm</label>
                    <Input
                      placeholder="Vị trí mối nguy hiểm"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Hoạt Động</label>
                    <Input
                      placeholder="Hoạt động liên quan"
                      value={formData.activity}
                      onChange={(e) => setFormData({ ...formData, activity: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* B. RISK ASSESSMENT (5x5 Matrix) */}
              <div className="space-y-4 pb-6 border-b">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <span className="bg-orange-600 text-white w-6 h-6 rounded flex items-center justify-center text-sm">B</span>
                  Đánh Giá Rủi Ro (Ma Trận 5x5)
                </h2>

                <div className="grid grid-cols-2 gap-6">
                  {/* Likelihood */}
                  <div>
                    <label className="block text-sm font-medium mb-3">Khả Năng Xảy Ra</label>
                    <div className="space-y-2">
                      {RISK_MATRIX.likelihood.map((label, index) => (
                        <label key={index} className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="likelihood"
                            value={index + 1}
                            checked={formData.likelihood === index + 1}
                            onChange={(e) => setFormData({ ...formData, likelihood: parseInt(e.target.value) })}
                            className="w-4 h-4"
                          />
                          <span className="text-sm">{index + 1} - {label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Severity */}
                  <div>
                    <label className="block text-sm font-medium mb-3">Mức Độ Nghiêm Trọng</label>
                    <div className="space-y-2">
                      {RISK_MATRIX.severity.map((label, index) => (
                        <label key={index} className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="radio"
                            name="severity"
                            value={index + 1}
                            checked={formData.severity === index + 1}
                            onChange={(e) => setFormData({ ...formData, severity: parseInt(e.target.value) })}
                            className="w-4 h-4"
                          />
                          <span className="text-sm">{index + 1} - {label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Risk Score Display */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-xs text-gray-600">Khả Năng</p>
                      <p className="text-2xl font-bold">{formData.likelihood}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">×</p>
                      <p className="text-2xl font-bold">×</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600">Mức Độ</p>
                      <p className="text-2xl font-bold">{formData.severity}</p>
                    </div>
                  </div>
                  <div className="mt-4 text-center">
                    <p className="text-xs text-gray-600 mb-1">Điểm Rủi Ro</p>
                    <p className={`text-3xl font-bold ${riskLevel.color} px-4 py-2 rounded inline-block`}>
                      {riskScore}
                    </p>
                    <p className={`text-sm font-medium mt-2 ${riskLevel.color} px-3 py-1 rounded inline-block`}>
                      {riskLevel.level}
                    </p>
                  </div>
                </div>
              </div>

              {/* C. CONTROL MEASURES */}
              <div className="space-y-4 pb-6 border-b">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <span className="bg-orange-600 text-white w-6 h-6 rounded flex items-center justify-center text-sm">C</span>
                  Biện Pháp Kiểm Soát
                </h2>

                <div>
                  <label className="block text-sm font-medium mb-2">Biện Pháp Kiểm Soát Hiện Tại</label>
                  <Textarea
                    placeholder="Mô tả các biện pháp kiểm soát đang được áp dụng"
                    value={formData.controlMeasures}
                    onChange={(e) => setFormData({ ...formData, controlMeasures: e.target.value })}
                    rows={4}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Rủi Ro Còn Lại (Residual Risk)</label>
                  <Textarea
                    placeholder="Mô tả rủi ro còn lại sau khi áp dụng biện pháp kiểm soát"
                    value={formData.residualRisk}
                    onChange={(e) => setFormData({ ...formData, residualRisk: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>

              {/* D. FILE UPLOAD */}
              <div className="space-y-4 pb-6 border-b">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <span className="bg-orange-600 text-white w-6 h-6 rounded flex items-center justify-center text-sm">D</span>
                  Tải Lên Chứng Cứ
                </h2>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600 mb-2">Kéo và thả tệp hoặc nhấp để chọn</p>
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                    accept="image/*,.pdf,.doc,.docx"
                  />
                  <label htmlFor="file-upload">
                    <Button type="button" variant="outline" asChild>
                      <span>Chọn Tệp</span>
                    </Button>
                  </label>
                  <p className="text-xs text-gray-500 mt-2">Hỗ trợ: Hình ảnh, PDF, DOCX (Max 10MB)</p>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Tệp Đã Tải Lên ({uploadedFiles.length}):</p>
                    {uploadedFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-orange-600" />
                          <div>
                            <p className="text-sm font-medium">{file.name}</p>
                            <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeFile(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3">
                <Button type="submit" disabled={createMutation.isPending} size="lg">
                  {createMutation.isPending ? "Đang Lưu..." : "Lưu Đánh Giá Rủi Ro"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    setShowForm(false);
                    setFormData({
                      title: "",
                      hazardDescription: "",
                      location: "",
                      activity: "",
                      likelihood: 1,
                      severity: 1,
                      controlMeasures: "",
                      residualRisk: "",
                    });
                    setUploadedFiles([]);
                  }}
                >
                  Hủy
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Risks List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Danh Sách Rủi Ro</h2>
        {!risks?.length ? (
          <Card>
            <CardContent className="pt-6 text-center text-gray-500">
              Chưa có đánh giá rủi ro nào
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {risks?.map((risk: any) => (
              <Card key={risk.id}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">{risk.title}</h3>
                        <Badge className={getRiskLevel(risk.riskScore).color}>
                          {risk.riskScore} - {getRiskLevel(risk.riskScore).level}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{risk.description}</p>
                      <div className="flex gap-4 mt-2 text-xs text-gray-500">
                        {risk.area && <span>📍 {risk.area}</span>}
                        <span>📊 {risk.likelihood} × {risk.severity} = {risk.riskScore}</span>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deleteMutation.mutate({ id: risk.id })}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
