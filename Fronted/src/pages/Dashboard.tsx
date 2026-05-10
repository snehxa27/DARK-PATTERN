import { useState, useEffect } from "react";
import { Shield, AlertTriangle, Target, Plus, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RiskBadge } from "@/components/RiskBadge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { getDashboardStats } from "@/lib/api";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchData() {
      try {
        const stats = await getDashboardStats();
        setData(stats);
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const stats = [
    { icon: Shield, label: "TOTAL SCANS", value: data?.stats?.total_scans || "0", change: "+0%", changeColor: "text-success" },
    { icon: AlertTriangle, label: "HIGH RISK DETECTIONS", value: data?.stats?.high_risk_detections || "0", badge: "High Alert", badgeColor: "bg-destructive/10 text-destructive" },
    { icon: Target, label: "ACCURACY SCORE", value: data?.stats?.accuracy_score || "0%", badge: "99th Percentile", badgeColor: "bg-success/10 text-success" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">Investigator Overview</h1>
          <p className="text-muted-foreground mt-2 text-lg">Sifting through the ethereal layers of user manipulation.</p>
        </div>
        <Button className="gradient-primary text-primary-foreground border-none hover-lift px-6 py-6 text-md font-semibold" onClick={() => navigate("/")}>
          <Plus className="w-5 h-5 mr-3" /> Start New Audit
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((s, i) => (
          <Card key={i} className="p-6 glass-card hover-lift transition-all border-border relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="flex items-start justify-between relative z-10">
              <div className="w-12 h-12 rounded-xl bg-background/50 border border-border flex items-center justify-center shadow-inner">
                <s.icon className="w-6 h-6 text-primary" />
              </div>
              {s.badge && <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider ${s.badgeColor}`}>{s.badge}</span>}
            </div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mt-6 font-semibold relative z-10">{s.label}</p>
            <p className="text-4xl font-black text-foreground mt-2 relative z-10">{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Chart + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <Card className="lg:col-span-3 p-6 glass-card hover-lift border-border">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-lg text-foreground">Manipulation Intensity</h3>
              <p className="text-sm text-muted-foreground">Detection trends over the last 30 days</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data?.chart_data || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: 'rgba(10,10,15,0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              <Legend wrapperStyle={{ fontSize: 13, paddingTop: '20px' }} />
              <Bar dataKey="Urgency" fill="hsl(252 100% 65%)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Scarcity" fill="hsl(330 100% 60%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="lg:col-span-2 p-6 glass-card hover-lift border-border flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
              Live Feed
            </h3>
            <button className="text-xs text-primary font-bold hover:underline" onClick={() => navigate("/history")}>VIEW ALL</button>
          </div>
          <div className="space-y-4 overflow-y-auto pr-2 flex-grow">
            {data?.recent_activity?.length > 0 ? (
              data.recent_activity.map((a: any, i: number) => (
                <div key={i} className="bg-background/40 hover:bg-background/80 transition-colors border border-border rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary">{a.site}</span>
                    <span className="text-[10px] text-muted-foreground">{a.time}</span>
                  </div>
                  <p className="text-sm text-foreground font-medium line-clamp-2">{a.text}</p>
                  <div className="mt-3">
                    <RiskBadge level={a.risk} />
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4 opacity-50">
                <Shield className="w-12 h-12 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No recent anomalies detected.</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Bottom CTA card */}
      <Card className="relative overflow-hidden p-10 bg-card border border-border animate-pulse-glow">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[100px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/20 blur-[100px] rounded-full pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h2 className="text-3xl font-extrabold text-foreground">Audit Full Domains Instantly.</h2>
            <p className="text-md text-muted-foreground mt-3 max-w-xl leading-relaxed">Our new Deep Scan engine fetches live URLs, renders HTML, and identifies psychological manipulation embedded in the DOM.</p>
          </div>
          <div className="flex gap-4 shrink-0">
            <Button className="gradient-primary text-primary-foreground border-none font-bold px-8 py-6 text-md hover-lift" onClick={() => navigate("/")}>Try URL Scanner</Button>
            <Button variant="outline" className="border-border text-foreground hover:bg-white/5 font-bold px-8 py-6 text-md hover-lift">Install Extension</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
