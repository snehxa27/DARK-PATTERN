import { useState, useEffect } from "react";
import { Search, Filter, Sparkles, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RiskBadge } from "@/components/RiskBadge";
import { useNavigate } from "react-router-dom";
import { getHistory, AnalyzeResponse } from "@/lib/api";

export default function HistoryPage() {
  const navigate = useNavigate();
  const [investigations, setInvestigations] = useState<AnalyzeResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getHistory();
        setInvestigations(data);
      } catch (error) {
        console.error("Failed to fetch history:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const filteredInvestigations = investigations.filter(inv => 
    inv.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.risk_level.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.patterns.some((p: string) => p.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Investigation History</h1>
          <p className="text-muted-foreground mt-1">Review and manage your previous ethereal pattern audits.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Filter className="w-4 h-4 mr-1" /> Risk Level</Button>
          <Button variant="outline" size="sm">This Month</Button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search previous scans, pattern names, or dates..." 
          className="pl-9 bg-muted/30 border-border" 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Table */}
      <Card className="shadow-card border border-border overflow-hidden">
        <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-border text-[10px] font-semibold tracking-wider text-muted-foreground">
          <div className="col-span-5">ANALYZED SNIPPET</div>
          <div className="col-span-2">DATE</div>
          <div className="col-span-2">PATTERN SEVERITY</div>
          <div className="col-span-2">RISK LEVEL</div>
          <div className="col-span-1"></div>
        </div>
        
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredInvestigations.length > 0 ? (
          filteredInvestigations.map((inv, i) => {
            const date = inv.timestamp ? new Date(inv.timestamp).toLocaleDateString() : "N/A";
            const time = inv.timestamp ? new Date(inv.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "";
            
            return (
              <div key={i} className="grid grid-cols-12 gap-4 px-5 py-4 border-b border-border last:border-none hover:bg-muted/30 transition-colors items-center">
                <div className="col-span-5">
                  <p className="text-sm font-medium text-foreground truncate max-w-sm">{inv.text}</p>
                  <p className="text-xs text-muted-foreground">{inv.patterns.join(", ") || "No patterns detected"}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-foreground">{date}</p>
                  <p className="text-xs text-muted-foreground">{time}</p>
                </div>
                <div className="col-span-2">
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className={`h-2 rounded-full ${inv.risk_level.toLowerCase() === 'high' ? 'bg-destructive w-4/5' : inv.risk_level.toLowerCase() === 'medium' ? 'bg-warning w-3/5' : 'bg-success w-1/5'}`} />
                  </div>
                </div>
                <div className="col-span-2">
                  <RiskBadge level={inv.risk_level.toLowerCase() as any} />
                </div>
                <div className="col-span-1">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-xs text-primary" 
                    onClick={() => navigate("/analysis", { state: { result: inv, originalText: inv.text } })}
                  >
                    View
                  </Button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-muted-foreground">No investigations found.</p>
            <Button variant="link" onClick={() => navigate("/")} className="text-primary mt-2">Start your first audit</Button>
          </div>
        )}
      </Card>

      <p className="text-xs text-muted-foreground uppercase tracking-widest">
        Showing {filteredInvestigations.length} of {investigations.length} investigations
      </p>

      <Button className="gradient-primary text-primary-foreground border-none shadow-elevated" onClick={() => navigate("/")}>
        + Start New Audit
      </Button>

      {/* AI insight cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 bg-primary/5 border border-primary/10">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <h3 className="font-bold text-foreground">Investigator Intelligence</h3>
          </div>
          <p className="text-sm text-muted-foreground">You've successfully identified widespread dark patterns. Your vigilant scanning has helped secure the digital narrative for thousands of users.</p>
          <Button variant="outline" size="sm" className="mt-3 text-primary border-primary/20">View Full Impact Report</Button>
        </Card>
        <Card className="p-5 bg-accent border border-primary/10">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <h3 className="font-bold text-foreground">Automated Discovery</h3>
          </div>
          <p className="text-sm text-muted-foreground">Set your recurring scans on your most visited domains to detect dark patterns as they emerge.</p>
          <button className="text-sm text-primary font-medium mt-3 hover:underline">Configure Automations →</button>
        </Card>
      </div>
    </div>
  );
}
