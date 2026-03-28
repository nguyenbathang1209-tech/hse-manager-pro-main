import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRBACContext, UserRole } from "@/contexts/RBACContext";
import { useState } from "react";

export default function RoleTester() {
  const { role: currentRole, setRole } = useRBACContext();
  const [selectedRole, setSelectedRole] = useState<UserRole>(currentRole);

  const roles: UserRole[] = ["employee", "supervisor", "manager"];

  const handleSetRole = (role: UserRole) => {
    setRole(role);
    setSelectedRole(role);
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="RBAC Role Tester" description="Test different user roles and permissions" />
      
      <div className="p-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Current Role</CardTitle>
              <CardDescription>
                Current: <span className="font-bold text-lg capitalize">{currentRole}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                {roles.map(role => (
                  <Button
                    key={role}
                    onClick={() => handleSetRole(role)}
                    variant={selectedRole === role ? "default" : "outline"}
                    className="capitalize"
                  >
                    {role}
                  </Button>
                ))}
              </div>

              <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                <h3 className="font-bold mb-2">Role Permissions:</h3>
                
                {selectedRole === "employee" && (
                  <ul className="text-sm space-y-1">
                    <li>✅ Can view: Actions (assigned), Incidents, Training, Daily Logs</li>
                    <li>✅ Can create: Incidents</li>
                    <li>✅ Can update: Actions (assigned to them)</li>
                    <li>❌ Cannot: Close incidents, Create actions, Edit SOP, View Budget, View Legal</li>
                  </ul>
                )}

                {selectedRole === "supervisor" && (
                  <ul className="text-sm space-y-1">
                    <li>✅ Can view: All visible to employee + Risks, Reports, Inspections</li>
                    <li>✅ Can create: Actions, Incidents</li>
                    <li>✅ Can update: Actions, Incidents (investigate)</li>
                    <li>❌ Cannot: Close incidents, Edit SOP, Create SOP, View Budget, View Legal</li>
                  </ul>
                )}

                {selectedRole === "manager" && (
                  <ul className="text-sm space-y-1">
                    <li>✅ Can view: All modules</li>
                    <li>✅ Can create: Actions, SOP, Risks, Incidents</li>
                    <li>✅ Can update: All resources</li>
                    <li>✅ Can close: Incidents, Actions</li>
                    <li>✅ Can access: Budget, Legal, Audit Trail, Settings</li>
                  </ul>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
