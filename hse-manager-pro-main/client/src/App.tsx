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
import Actions from "@/pages/Actions";
import LegalAdvanced from "@/pages/LegalAdvanced";
import Login from "@/pages/Login";
import AuditTrail from "@/pages/AuditTrail";
import Categories from "@/pages/Categories";
import DailyLogs from "@/pages/DailyLogs";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { DataProvider } from "./contexts/DataContext";
import { Sidebar } from "./components/Sidebar";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 ml-72">
        <Switch>
          <Route path="/" component={DashboardWorking} />
          <Route path="/incidents" component={IncidentsProfessional} />
          <Route path="/risks" component={RisksProfessional} />
          <Route path="/inspections" component={Inspections} />
          <Route path="/trainings" component={Trainings} />
          <Route path="/regulations" component={Regulations} />
          <Route path="/budgets" component={Budgets} />
          <Route path="/reports" component={Reports} />
          <Route path="/documents" component={DocumentsWorking} />
          <Route path="/hseplans" component={HSEPlans} />
          <Route path="/settings" component={Settings} />
          <Route path="/actions" component={ActionsProfessional} />
          <Route path="/audit-trail" component={AuditTrail} />
          <Route path="/categories" component={Categories} />
          <Route path="/daily-logs" component={DailyLogs} />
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
        <DataProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </DataProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
