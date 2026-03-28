import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus, TrendingUp, Trash2 } from "lucide-react";

export default function Budgets() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    plannedAmount: 0,
    fiscalYear: new Date().getFullYear().toString(),
  });

  const { data: budgetsData, refetch } = trpc.budgets.list.useQuery(
    { fiscalYear: formData.fiscalYear },
    { enabled: true }
  );
  const budgets = budgetsData?.data || [];

  const createMutation = trpc.budgets.create.useMutation({
    onSuccess: () => {
      setFormData({ title: "", category: "", plannedAmount: 0, fiscalYear: new Date().getFullYear().toString() });
      setShowForm(false);
      refetch();
    },
  });

  const deleteMutation = trpc.budgets.delete.useMutation({
    onSuccess: () => refetch(),
  });

  const handleCreate = async () => {
    if (!formData.title || !formData.category || formData.plannedAmount <= 0) return;

    await createMutation.mutateAsync({
      title: formData.title,
      category: formData.category,
      plannedAmount: formData.plannedAmount,
      fiscalYear: formData.fiscalYear,
    });
    refetch();
  };

  const totalPlanned = budgets?.reduce((sum: number, b: any) => sum + parseFloat(b.plannedAmount), 0) || 0;
  const totalActual = budgets?.reduce((sum: number, b: any) => sum + parseFloat(b.actualAmount), 0) || 0;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Budget Management</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-2" />
          New Budget
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600">Total Planned</p>
            <p className="text-2xl font-bold">${totalPlanned.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600">Total Actual</p>
            <p className="text-2xl font-bold text-blue-600">${totalActual.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-600">Variance</p>
            <p className={`text-2xl font-bold ${totalActual > totalPlanned ? "text-red-600" : "text-green-600"}`}>
              ${(totalActual - totalPlanned).toFixed(2)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Create Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create Budget</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Budget title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
            <select
              className="w-full border rounded px-3 py-2"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="">Select category</option>
              <option value="Equipment">Equipment</option>
              <option value="Training">Training</option>
              <option value="PPE">PPE</option>
              <option value="Safety Systems">Safety Systems</option>
              <option value="Other">Other</option>
            </select>
            <Input
              type="number"
              placeholder="Planned amount"
              value={formData.plannedAmount}
              onChange={(e) => setFormData({ ...formData, plannedAmount: parseFloat(e.target.value) })}
            />
            <Input
              type="number"
              placeholder="Fiscal year"
              value={formData.fiscalYear}
              onChange={(e) => setFormData({ ...formData, fiscalYear: e.target.value })}
            />
            <div className="flex gap-2">
              <Button onClick={handleCreate} disabled={createMutation.isPending} className="flex-1">
                Create Budget
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Budgets List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Budget Items</h2>
        {!budgets.length ? (
          <div className="text-center py-8 text-gray-500">No budgets found</div>
        ) : (
          <div className="grid gap-4">
            {budgets.map((budget: any) => {
              const planned = parseFloat(budget.plannedAmount);
              const actual = parseFloat(budget.actualAmount);
              const percentage = (actual / planned) * 100;

              return (
                <Card key={budget.id}>
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <TrendingUp className="w-4 h-4" />
                          <h3 className="font-semibold">{budget.title}</h3>
                          <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                            {budget.category}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          Planned: ${planned.toFixed(2)} | Actual: ${actual.toFixed(2)}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteMutation.mutate({ id: budget.id })}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          percentage > 100 ? "bg-red-600" : percentage > 80 ? "bg-yellow-600" : "bg-green-600"
                        }`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-2">{percentage.toFixed(1)}% spent</p>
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
