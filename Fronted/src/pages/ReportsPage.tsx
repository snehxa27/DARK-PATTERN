import { useState, useEffect } from "react";
import { FileText, Download, Share2, Loader2, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RiskBadge } from "@/components/RiskBadge";
import { useNavigate } from "react-router-dom";
import { getReports } from "@/lib/api";

export default function ReportsPage() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getReports();
        setReports(data);
      } catch (error) {
        console.error("Failed to fetch reports:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Reports</h1>
          <p className="text-muted-foreground mt-1">All generated investigation reports.</p>
        </div>
        <Button variant="outline" size="sm"><Download className="w-4 h-4 mr-1" /> Export All</Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : reports.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reports.map((r, i) => (
            <Card key={i} className="p-5 shadow-card border border-border hover:shadow-elevated transition-shadow cursor-pointer" onClick={() => navigate("/history")}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{r.title}</h3>
                    <p className="text-xs text-muted-foreground">{r.date}</p>
                  </div>
                </div>
                <RiskBadge level={r.risk} />
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Manipulation Score: <span className="font-bold text-foreground">{r.score}/100</span>
                </div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">{r.intent}</div>
                <Share2 className="w-4 h-4 text-muted-foreground" />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-20 text-center flex flex-col items-center justify-center border-dashed">
          <AlertCircle className="w-12 h-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold">No Reports Generated</h3>
          <p className="text-muted-foreground max-w-xs mx-auto mt-2">
            Once you perform your first text analysis, the detailed report will appear here.
          </p>
          <Button onClick={() => navigate("/")} className="mt-6 gradient-primary text-primary-foreground border-none">
            Start First Audit
          </Button>
        </Card>
      )}
    </div>
  );
}
