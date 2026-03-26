import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit2, Trash2, Calendar } from "lucide-react";

export default function HSEPlans() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    year: new Date().getFullYear(),
    title: "",
    objectives: "",
  });

  const { data: plans } = trpc.hseplans.list.useQuery();
  const createPlan = trpc.hseplans.create.useMutation();
  const deletePlan = trpc.hseplans.delete.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPlan.mutateAsync(formData);
      setFormData({ year: new Date().getFullYear(), title: "", objectives: "" });
      setShowForm(false);
    } catch (error) {
      console.error("Error creating plan:", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Bạn chắc chắn muốn xóa kế hoạch này?")) {
      try {
        await deletePlan.mutateAsync({ id });
      } catch (error) {
        console.error("Error deleting plan:", error);
      }
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Kế Hoạch HSE Hàng Năm</h1>
          <p className="text-gray-600 mt-1">Quản lý mục tiêu và hoạt động HSE hàng năm</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="w-4 h-4" />
          Tạo Kế Hoạch
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Tạo Kế Hoạch HSE Mới</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Năm</label>
                <input
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Tiêu Đề</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="VD: Kế hoạch HSE 2026"
                  className="w-full px-3 py-2 border rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Mục Tiêu</label>
                <textarea
                  value={formData.objectives}
                  onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                  placeholder="Nhập các mục tiêu HSE..."
                  className="w-full px-3 py-2 border rounded-lg h-24"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={createPlan.isPending}>
                  {createPlan.isPending ? "Đang lưu..." : "Lưu Kế Hoạch"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Hủy
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {!plans || plans.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-gray-500">
              Chưa có kế hoạch HSE nào. Tạo kế hoạch đầu tiên của bạn.
            </CardContent>
          </Card>
        ) : (
          plans.map((plan: any) => (
            <Card key={plan.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle>{plan.title}</CardTitle>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="outline">Năm {plan.year}</Badge>
                      <Badge
                        variant={
                          plan.status === "completed"
                            ? "default"
                            : plan.status === "in_progress"
                            ? "secondary"
                            : "outline"
                        }
                      >
                        {plan.status === "draft"
                          ? "Nháp"
                          : plan.status === "approved"
                          ? "Phê Duyệt"
                          : plan.status === "in_progress"
                          ? "Đang Thực Hiện"
                          : "Hoàn Thành"}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(plan.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {plan.objectives && (
                  <div>
                    <h4 className="font-semibold text-sm mb-1">Mục Tiêu</h4>
                    <p className="text-sm text-gray-600">{plan.objectives}</p>
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm">
                    <Calendar className="w-4 h-4 mr-1" />
                    Xem Hoạt Động
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
