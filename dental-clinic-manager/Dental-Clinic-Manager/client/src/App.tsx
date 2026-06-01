import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sidebar } from "@/components/Sidebar";
import Dashboard from "@/pages/Dashboard";
import CalendarPage from "@/pages/CalendarPage";
import DoctorsPage from "@/pages/DoctorsPage";
import PatientsPage from "@/pages/PatientsPage";
import DailyPage from "@/pages/DailyPage";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <div className="min-h-screen bg-secondary/20 flex font-sans" dir="rtl">
      {/* Sidebar is fixed on right */}
      <Sidebar />
      
      {/* Main content pushed by sidebar width on desktop */}
      <main className="flex-1 lg:mr-64 p-4 lg:p-8 overflow-auto min-h-screen">
        <div className="max-w-7xl mx-auto pb-10">
          <Switch>
            <Route path="/" component={Dashboard} />
            <Route path="/calendar" component={CalendarPage} />
            <Route path="/doctors" component={DoctorsPage} />
            <Route path="/patients" component={PatientsPage} />
            <Route path="/daily/:date" component={DailyPage} />
            <Route component={NotFound} />
          </Switch>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
