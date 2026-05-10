import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/AppLayout";
import Index from "./pages/Index";
import ReportsPage from "./pages/ReportsPage";
import SettingsPage from "./pages/SettingsPage";
import Dashboard from "./pages/Dashboard";
import HistoryPage from "./pages/HistoryPage";
import AnalysisResult from "./pages/AnalysisResult";
import DetailedReport from "./pages/DetailedReport";
import Benchmarks from "./pages/Benchmarks";
import BadgeGenerator from "./pages/BadgeGenerator";
import UIRewriter from "./pages/UIRewriter";
import TrainingGame from "./pages/TrainingGame";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppLayout>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/analysis" element={<AnalysisResult />} />
            <Route path="/report" element={<DetailedReport />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/benchmarks" element={<Benchmarks />} />
            <Route path="/badge-generator" element={<BadgeGenerator />} />
            <Route path="/ui-rewriter" element={<UIRewriter />} />
            <Route path="/training" element={<TrainingGame />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
