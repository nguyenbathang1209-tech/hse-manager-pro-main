import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, CheckCircle, AlertCircle } from "lucide-react";


export default function Regulations() {
  const [showForm, setShowForm] = useState(false);
  const toast = (msg: any) => console.log(msg);
  const [formData, setFormData] = useState({
    title: "",
    regulationCode: "",
    category: "",
    effectiveDate: "",
  });

  const { data: regulations, refetch } = trpc.regulations.list.useQuery({
    category: formData.category || undefined,
  });

  const createMutation = trpc.regulations.create.useMutation({
    onSuccess: () => {
      toast({ title: "Regulation added successfully" });
      setFormData({ title: "", regulationCode: "", category: "", effectiveDate: "" });
      setShowForm(false);
      refetch();
    },
  });

  const deleteMutation = trpc.regulations.delete.useMutation({
    onSuccess: () => {
      toast({ title: "Regulation deleted" });
      refetch();
    },
  });

  const handleCreate = async () => {
    if (!formData.title || !formData.regulationCode || !formData.category) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }

    await createMutation.mutateAsync({
      title: formData.title,
      regulationCode: formData.regulationCode,
      category: formData.category,
      effectiveDate: new Date(formData.effectiveDate || new Date()),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Legal Compliance & Regulations</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Regulation
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Regulation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Regulation title (e.g., ISO 45001:2018)"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
            <Input
              placeholder="Regulation code (e.g., ISO-45001)"
              value={formData.regulationCode}
              onChange={(e) => setFormData({ ...formData, regulationCode: e.target.value })}
            />
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="">Select category</option>
              <option value="ISO">ISO Standards</option>
              <option value="National">National Laws</option>
              <option value="Local">Local Regulations</option>
              <option value="Industry">Industry Standards</option>
            </select>
            <Input
              type="date"
              value={formData.effectiveDate}
              onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
            />
            <div className="flex gap-2">
              <Button onClick={handleCreate} disabled={createMutation.isPending} className="flex-1">
                Add Regulation
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Regulations List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Active Regulations</h2>
        {!regulations?.data?.length ? (
          <div className="text-center py-8 text-gray-500">No regulations found</div>
        ) : (
          <div className="grid gap-4">
            {regulations?.data?.map((reg: any) => (
              <Card key={reg.id}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        {reg.complianceStatus === "compliant" ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-red-600" />
                        )}
                        <h3 className="font-semibold">{reg.title}</h3>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                          {reg.category}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">Code: {reg.regulationCode}</p>
                      {reg.description && (
                        <p className="text-sm text-gray-500 mt-2">{reg.description}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-2">
                        Effective: {new Date(reg.effectiveDate).toLocaleDateString()}
                        {reg.expiryDate && ` • Expires: ${new Date(reg.expiryDate).toLocaleDateString()}`}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deleteMutation.mutate({ id: reg.id })}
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
