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
import { Plus, Trash2, Download, Upload, FileText, X } from "lucide-react";
import { toast } from "sonner";

interface FileUpload {
  name: string;
  size: number;
  type: string;
  data?: string;
}

export default function DocumentsWorking() {
  const [showForm, setShowForm] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<FileUpload | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    category: "SOP",
    version: "1.0",
    description: "",
    effectiveDate: new Date().toISOString().split("T")[0],
  });

  // Queries
  const { data: documents, refetch } = trpc.documents.list.useQuery({});
  const createMutation = trpc.documents.create.useMutation();
  const deleteMutation = trpc.documents.delete.useMutation();

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      toast.error("File quá lớn (max 50MB)");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadedFile({
        name: file.name,
        size: file.size,
        type: file.type,
        data: event.target?.result as string,
      });
      toast.success(`Tải lên ${file.name} thành công`);
    };
    reader.readAsDataURL(file);
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !uploadedFile) {
      toast.error("Vui lòng điền đầy đủ thông tin và chọn file");
      return;
    }

    try {
      await createMutation.mutateAsync({
        name: formData.name,
        category: formData.category,
        version: formData.version,
        fileData: uploadedFile.data || "",
        fileName: uploadedFile.name,
        mimeType: uploadedFile.type,
        effectiveDate: new Date(formData.effectiveDate),
        description: formData.description || undefined,
      });

      toast.success("Tải lên tài liệu thành công");

      // Reset form
      setFormData({
        name: "",
        category: "SOP",
        version: "1.0",
        description: "",
        effectiveDate: new Date().toISOString().split("T")[0],
      });
      setUploadedFile(null);
      setShowForm(false);
      refetch();
    } catch (error) {
      toast.error("Lỗi khi tải lên tài liệu");
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Quản Lý Tài Liệu HSE</h1>
          <p className="text-gray-600 mt-1">Lưu trữ và quản lý SOP, quy trình, chính sách HSE</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} size="lg">
          <Plus className="w-4 h-4 mr-2" />
          Tải Lên Tài Liệu Mới
        </Button>
      </div>

      {/* Upload Form */}
      {showForm && (
        <Card className="border-2 border-purple-200">
          <CardHeader className="bg-purple-50">
            <CardTitle>Tải Lên Tài Liệu HSE</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Tên Tài Liệu *</label>
                <Input
                  placeholder="Ví dụ: Quy Trình An Toàn Khu Vực A"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Danh Mục</label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SOP">SOP (Quy Trình Tiêu Chuẩn)</SelectItem>
                      <SelectItem value="Policy">Chính Sách</SelectItem>
                      <SelectItem value="Procedure">Quy Trình</SelectItem>
                      <SelectItem value="WorkInstruction">Hướng Dẫn Làm Việc</SelectItem>
                      <SelectItem value="Form">Biểu Mẫu</SelectItem>
                      <SelectItem value="Report">Báo Cáo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phiên Bản</label>
                  <Input
                    placeholder="1.0"
                    value={formData.version}
                    onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Mô Tả</label>
                <Textarea
                  placeholder="Mô tả chi tiết tài liệu"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Ngày Có Hiệu Lực</label>
                <Input
                  type="date"
                  value={formData.effectiveDate}
                  onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
                />
              </div>

              {/* File Upload */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-gray-600 mb-2">Kéo và thả file hoặc nhấp để chọn</p>
                <input
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
                />
                <label htmlFor="file-upload">
                  <Button type="button" variant="outline" asChild>
                    <span>Chọn File</span>
                  </Button>
                </label>
                <p className="text-xs text-gray-500 mt-2">Hỗ trợ: PDF, DOCX, XLSX, PPTX (Max 50MB)</p>
              </div>

              {uploadedFile && (
                <div className="flex items-center justify-between bg-gray-50 p-3 rounded">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-purple-600" />
                    <div>
                      <p className="text-sm font-medium">{uploadedFile.name}</p>
                      <p className="text-xs text-gray-500">{(uploadedFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setUploadedFile(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}

              <div className="flex gap-3">
                <Button type="submit" disabled={createMutation.isPending} size="lg">
                  {createMutation.isPending ? "Đang Tải Lên..." : "Tải Lên Tài Liệu"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => {
                    setShowForm(false);
                    setUploadedFile(null);
                    setFormData({
                      name: "",
                      category: "SOP",
                      version: "1.0",
                      description: "",
                      effectiveDate: new Date().toISOString().split("T")[0],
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

      {/* Documents List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Danh Sách Tài Liệu</h2>
        {!documents?.data?.length ? (
          <Card>
            <CardContent className="pt-6 text-center text-gray-500">
              Chưa có tài liệu nào
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {documents?.data?.map((doc: any) => (
              <Card key={doc.id}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <FileText className="w-5 h-5 text-purple-600" />
                        <h3 className="font-semibold text-lg">{doc.name}</h3>
                        <Badge variant="outline">v{doc.version}</Badge>
                        <Badge>{doc.category}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{doc.fileName}</p>
                      <div className="flex gap-4 text-xs text-gray-500">
                        <span>📅 Có hiệu lực: {new Date(doc.effectiveDate).toLocaleDateString("vi-VN")}</span>
                        <span>📊 {(doc.fileSize / 1024).toFixed(2)} KB</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Tải Xuống
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteMutation.mutate({ id: doc.id })}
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
