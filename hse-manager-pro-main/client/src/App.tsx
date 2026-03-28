import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import DashboardWorking from "@/pages/DashboardWorking";
import IncidentsWorking from "@/pages/IncidentsWorking";
import RisksWorking from "@/pages/RisksWorking";
import IncidentsProfessional from "@/pages/IncidentsProfessional";
import RisksProfessional from "@/pages/RisksProfessional";
import ActionsProfessional from "@/pages/ActionsProfessional";
import DocumentsWorking from "@/pages/DocumentsWorking";
import HSEPlans from "@/pages/HSEPlans";
import Inspections from "@/pages/Inspections";
import Trainings from "@/pages/Trainings";
import Regulations from "@/pages/Regulations";
import Budgets from "@/pages/Budgets";
import Reports from "@/pages/Reports";
import Settings from "@/pages/Settings";
import AISettings from "@/pages/AISettings";
import Actions from "@/pages/Actions";
import LegalAdvanced from "@/pages/LegalAdvanced";
import Login from "@/pages/Login";
import AuditTrail from "@/pages/AuditTrail";
import Categories from "@/pages/Categories";
import DailyLogs from "@/pages/DailyLogs";
import SOP from "@/pages/SOP";
import Compliance from "@/pages/Compliance";
import RoleTester from "@/pages/RoleTester";
import { Route, Switch } from "wouter";
import { useState } from "react";
import { AICommandAssistant } from "@/components/AICommandAssistant";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { DataProvider } from "./contexts/DataContext";
import { RBACProvider } from "./contexts/RBACContext";
import { Sidebar } from "./components/Sidebar";

function Router() {
  const [aiOpen, setAiOpen] = useState(false);

  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 ml-72">
        <button
          className="fixed bottom-8 right-8 z-50 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full shadow-lg px-6 py-3 text-lg font-bold hover:scale-105 transition"
          onClick={() => setAiOpen(true)}
        >
          ✨ AI
        </button>
        <AICommandAssistant isOpen={aiOpen} onOpenChange={setAiOpen} />
        <Switch>
          <Route path="/" component={DashboardWorking} />
          <Route path="/incidents" component={IncidentsProfessional} />
          <Route path="/risks" component={RisksProfessional} />
          <Route path="/inspections" component={Inspections} />
          <Route path="/training" component={Trainings} />
          <Route path="/trainings" component={Trainings} />
          <Route path="/regulations" component={Regulations} />
          <Route path="/budget" component={Budgets} />
          <Route path="/budgets" component={Budgets} />
          <Route path="/reports" component={Reports} />
          <Route path="/report" component={Reports} />
          <Route path="/documents" component={DocumentsWorking} />
          <Route path="/hseplans" component={HSEPlans} />
          <Route path="/settings" component={Settings} />
          <Route path="/settings/ai" component={AISettings} />
          <Route path="/actions" component={ActionsProfessional} />
          <Route path="/audit-trail" component={AuditTrail} />
          <Route path="/categories" component={Categories} />
          <Route path="/daily-logs" component={DailyLogs} />
          <Route path="/sop" component={SOP} />
          <Route path="/compliance" component={Compliance} />
          <Route path="/legal" component={LegalAdvanced} />
          <Route path="/dev/role-tester" component={RoleTester} />
          <Route path="/404" component={NotFound} />
          <Route path="/login" component={Login} />
          {/* Final fallback route */}
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <RBACProvider>
          <DataProvider>
            <TooltipProvider>
              <Toaster />
              <Router />
            </TooltipProvider>
          </DataProvider>
        </RBACProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
