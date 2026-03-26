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
import { AlertCircle, Plus, Trash2, Edit2, Upload, FileText, X } from "lucide-react";
import { toast } from "sonner";

type IncidentType = "near_miss" | "unsafe_act" | "unsafe_condition" | "incident" | "accident";
type SeverityLevel = "low" | "medium" | "high" | "critical";
type IncidentStatus = "reported" | "investigating" | "action_required" | "closed";

interface FileUpload {
  name: string;
  size: number;
  type: string;
  url?: string;
}

export default function IncidentsProfessional() {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<FileUpload[]>([]);
  const [whyAnalysis, setWhyAnalysis] = useState<string[]>(["", "", "", "", ""]);

  // Form state
  const [formData, setFormData] = useState({
    // Basic Information
    title: "",
    description: "",
    type: "incident" as IncidentType,
    severity: "medium" as SeverityLevel,
    location: "",
    department: "",
    date: new Date().toISOString().split("T")[0],
    time: "09:00",
    affectedPersons: 0,
    witnesses: "",

    // Investigation
    immediateCause: "",
    contributingFactors: "",

    // Corrective Actions
    actions: [] as Array<{
      title: string;
      responsible: string;
      deadline: string;
      priority: "low" | "medium" | "high";
    }>,
  });

  // Queries
  const { data: incidents, refetch } = trpc.incidents.list.useQuery();
  const createMutation = trpc.incidents.create.useMutation();
  const updateMutation = trpc.incidents.update.useMutation();
  const deleteMutation = trpc.incidents.delete.useMutation();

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

  // Add corrective action
  const addAction = () => {
    setFormData({
      ...formData,
      actions: [
        ...formData.actions,
        { title: "", responsible: "", deadline: "", priority: "medium" },
      ],
    });
  };

  // Remove corrective action
  const removeAction = (index: number) => {
    setFormData({
      ...formData,
      actions: formData.actions.filter((_, i) => i !== index),
    });
  };

  // Update why analysis
  const updateWhyAnalysis = (index: number, value: string) => {
    const newAnalysis = [...whyAnalysis];
    newAnalysis[index] = value;
    setWhyAnalysis(newAnalysis);
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error("Vui lòng điền đầy đủ thông tin cơ bản");
      return;
    }

    try {
      const code = `INC-${Date.now().toString(36).toUpperCase()}`;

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

      toast.success("Tạo báo cáo sự cố thành công");

      // Reset form
      setFormData({
        title: "",
        description: "",
        type: "incident",
        severity: "medium",
        location: "",
        department: "",
        date: new Date().toISOString().split("T")[0],
        time: "09:00",
        affectedPersons: 0,
        witnesses: "",
        immediateCause: "",
        contributingFactors: "",
        actions: [],
      });
      setUploadedFiles([]);
      setWhyAnalysis(["", "", "", "", ""]);
      setShowForm(false);
      refetch();
    } catch (error) {
      toast.error("Lỗi khi tạo báo cáo sự cố");
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Quản Lý Sự Cố</h1>
          <p className="text-gray-600 mt-1">Báo cáo và điều tra sự cố HSE theo tiêu chuẩn chuyên nghiệp</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} size="lg">
          <Plus className="w-4 h-4 mr-2" />
          Báo Cáo Sự Cố Mới
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <Card className="border-2 border-blue-200">
          <CardHeader className="bg-blue-50">
            <CardTitle>Báo Cáo Sự Cố HSE - Mẫu Chuyên Nghiệp</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* A. BASIC INFORMATION */}
              <div className="space-y-4 pb-6 border-b">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <span className="bg-blue-600 text-white w-6 h-6 rounded flex items-center justify-center text-sm">A</span>
                  Thông Tin Cơ Bản
                </h2>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Tiêu Đề Sự Cố *</label>
                    <Input
                      placeholder="Mô tả ngắn gọn sự cố"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Loại Sự Cố *</label>
                    <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="near_miss">Gần Như Xảy Ra</SelectItem>
                        <SelectItem value="unsafe_act">Hành Động Không An Toàn</SelectItem>
                        <SelectItem value="unsafe_condition">Điều Kiện Không An Toàn</SelectItem>
                        <SelectItem value="incident">Sự Cố</SelectItem>
                        <SelectItem value="accident">Tai Nạn</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Mô Tả Chi Tiết *</label>
                  <Textarea
                    placeholder="Mô tả đầy đủ những gì đã xảy ra"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Ngày Xảy Ra *</label>
                    <Input
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Giờ Xảy Ra</label>
                    <Input
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Địa Điểm</label>
                    <Input
                      placeholder="Vị trí xảy ra sự cố"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Phòng Ban</label>
                    <Input
                      placeholder="Phòng ban liên quan"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Mức Độ Nghiêm Trọng *</label>
                    <Select value={formData.severity} onValueChange={(value: any) => setFormData({ ...formData, severity: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Thấp</SelectItem>
                        <SelectItem value="medium">Trung Bình</SelectItem>
                        <SelectItem value="high">Cao</SelectItem>
                        <SelectItem value="critical">Rất Cao</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Số Người Bị Ảnh Hưởng</label>
                    <Input
                      type="number"
                      min="0"
                      value={formData.affectedPersons}
                      onChange={(e) => setFormData({ ...formData, affectedPersons: parseInt(e.target.value) })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Nhân Chứng</label>
                  <Input
                    placeholder="Tên những người chứng kiến"
                    value={formData.witnesses}
                    onChange={(e) => setFormData({ ...formData, witnesses: e.target.value })}
                  />
                </div>
              </div>

              {/* B. FILE UPLOAD */}
              <div className="space-y-4 pb-6 border-b">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <span className="bg-blue-600 text-white w-6 h-6 rounded flex items-center justify-center text-sm">B</span>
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
                          <FileText className="w-4 h-4 text-blue-600" />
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

              {/* C. INVESTIGATION */}
              <div className="space-y-4 pb-6 border-b">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <span className="bg-blue-600 text-white w-6 h-6 rounded flex items-center justify-center text-sm">C</span>
                  Điều Tra
                </h2>

                <div>
                  <label className="block text-sm font-medium mb-2">Nguyên Nhân Trực Tiếp</label>
                  <Textarea
                    placeholder="Nguyên nhân trực tiếp gây ra sự cố"
                    value={formData.immediateCause}
                    onChange={(e) => setFormData({ ...formData, immediateCause: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="space-y-3">
                  <label className="block text-sm font-medium">Phân Tích 5 Tại Sao (5 Why)</label>
                  {whyAnalysis.map((why, index) => (
                    <div key={index}>
                      <label className="text-xs text-gray-600 mb-1 block">Tại Sao {index + 1}</label>
                      <Input
                        placeholder={`Tại sao ${index + 1}...`}
                        value={why}
                        onChange={(e) => updateWhyAnalysis(index, e.target.value)}
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Các Yếu Tố Góp Phần</label>
                  <Textarea
                    placeholder="Các yếu tố khác góp phần vào sự cố"
                    value={formData.contributingFactors}
                    onChange={(e) => setFormData({ ...formData, contributingFactors: e.target.value })}
                    rows={3}
                  />
                </div>
              </div>

              {/* D. CORRECTIVE ACTIONS */}
              <div className="space-y-4 pb-6 border-b">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <span className="bg-blue-600 text-white w-6 h-6 rounded flex items-center justify-center text-sm">D</span>
                    Hành Động Khắc Phục
                  </h2>
                  <Button type="button" variant="outline" size="sm" onClick={addAction}>
                    <Plus className="w-4 h-4 mr-2" />
                    Thêm Hành Động
                  </Button>
                </div>

                {formData.actions.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">Chưa có hành động khắc phục nào</p>
                ) : (
                  <div className="space-y-4">
                    {formData.actions.map((action, index) => (
                      <div key={index} className="bg-gray-50 p-4 rounded space-y-3">
                        <div className="flex justify-between items-start">
                          <h3 className="font-medium">Hành Động {index + 1}</h3>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeAction(index)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>

                        <Input
                          placeholder="Tiêu đề hành động"
                          value={action.title}
                          onChange={(e) => {
                            const newActions = [...formData.actions];
                            newActions[index].title = e.target.value;
                            setFormData({ ...formData, actions: newActions });
                          }}
                        />

                        <Input
                          placeholder="Người chịu trách nhiệm"
                          value={action.responsible}
                          onChange={(e) => {
                            const newActions = [...formData.actions];
                            newActions[index].responsible = e.target.value;
                            setFormData({ ...formData, actions: newActions });
                          }}
                        />

                        <div className="grid grid-cols-2 gap-3">
                          <Input
                            type="date"
                            value={action.deadline}
                            onChange={(e) => {
                              const newActions = [...formData.actions];
                              newActions[index].deadline = e.target.value;
                              setFormData({ ...formData, actions: newActions });
                            }}
                          />
                          <Select
                            value={action.priority}
                            onValueChange={(value: any) => {
                              const newActions = [...formData.actions];
                              newActions[index].priority = value;
                              setFormData({ ...formData, actions: newActions });
                            }}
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
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3">
                <Button type="submit" disabled={createMutation.isPending} size="lg">
                  {createMutation.isPending ? "Đang Lưu..." : "Lưu Báo Cáo Sự Cố"}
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
                      type: "incident",
                      severity: "medium",
                      location: "",
                      department: "",
                      date: new Date().toISOString().split("T")[0],
                      time: "09:00",
                      affectedPersons: 0,
                      witnesses: "",
                      immediateCause: "",
                      contributingFactors: "",
                      actions: [],
                    });
                    setUploadedFiles([]);
                    setWhyAnalysis(["", "", "", "", ""]);
                  }}
                >
                  Hủy
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Incidents List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Danh Sách Sự Cố</h2>
        {!incidents?.length ? (
          <Card>
            <CardContent className="pt-6 text-center text-gray-500">
              Chưa có báo cáo sự cố nào
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {incidents?.map((incident: any) => (
              <Card key={incident.id}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">{incident.title}</h3>
                        <Badge variant={incident.severity === "critical" ? "destructive" : "secondary"}>
                          {incident.severity}
                        </Badge>
                        <Badge variant="outline">{incident.type}</Badge>
                      </div>
                      <p className="text-sm text-gray-600">{incident.description}</p>
                      <div className="flex gap-4 mt-2 text-xs text-gray-500">
                        {incident.location && <span>📍 {incident.location}</span>}
                        {incident.affectedPersons > 0 && <span>👥 {incident.affectedPersons} người</span>}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteMutation.mutate({ id: incident.id })}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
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
