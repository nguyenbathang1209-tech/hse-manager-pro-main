import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus, Users, Trash2, CheckCircle } from "lucide-react";

export default function Trainings() {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    trainer: "",
    trainingDate: "",
    duration: 0,
    location: "",
  });

  const { data: trainings, refetch } = trpc.trainings.list.useQuery({});

  const createMutation = trpc.trainings.create.useMutation({
    onSuccess: () => {
      setFormData({ name: "", trainer: "", trainingDate: "", duration: 0, location: "" });
      setShowForm(false);
      refetch();
    },
  });

  const deleteMutation = trpc.trainings.delete.useMutation({
    onSuccess: () => refetch(),
  });

  const updateStatusMutation = trpc.trainings.updateStatus.useMutation({
    onSuccess: () => refetch(),
  });

  const handleCreate = async () => {
    if (!formData.name || !formData.trainer || !formData.trainingDate) return;

    await createMutation.mutateAsync({
      name: formData.name,
      trainer: formData.trainer,
      trainingDate: new Date(formData.trainingDate),
      duration: formData.duration || undefined,
      location: formData.location || undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Training Management</h1>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4 mr-2" />
          New Training
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create Training Course</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Training name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Input
              placeholder="Trainer name"
              value={formData.trainer}
              onChange={(e) => setFormData({ ...formData, trainer: e.target.value })}
            />
            <Input
              type="date"
              value={formData.trainingDate}
              onChange={(e) => setFormData({ ...formData, trainingDate: e.target.value })}
            />
            <Input
              type="number"
              placeholder="Duration (hours)"
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
            />
            <Input
              placeholder="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
            <div className="flex gap-2">
              <Button onClick={handleCreate} disabled={createMutation.isPending} className="flex-1">
                Create Training
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Trainings List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Training Courses</h2>
        {!trainings?.data?.length ? (
          <div className="text-center py-8 text-gray-500">No trainings found</div>
        ) : (
          <div className="grid gap-4">
            {trainings?.data?.map((training: any) => (
              <Card key={training.id}>
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{training.name}</h3>
                        <span className={`text-xs px-2 py-1 rounded ${
                          training.status === "planned" ? "bg-gray-100 text-gray-700" :
                          training.status === "in_progress" ? "bg-yellow-100 text-yellow-700" :
                          training.status === "completed" ? "bg-green-100 text-green-700" :
                          "bg-red-100 text-red-700"
                        }`}>
                          {training.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>Trainer: {training.trainer}</span>
                        {training.duration && <span>Duration: {training.duration}h</span>}
                        {training.location && <span>Location: {training.location}</span>}
                      </div>
                      <p className="text-xs text-gray-400 mt-2">
                        Date: {new Date(training.trainingDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {training.status !== "completed" && (
                        <Button
                          size="sm"
                          onClick={() => updateStatusMutation.mutate({ id: training.id, status: "completed" })}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteMutation.mutate({ id: training.id })}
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
