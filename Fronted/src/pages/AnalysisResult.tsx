import { useState } from "react";
import { ArrowLeft, Copy, FileDown, AlertCircle, CheckCircle2, ShieldAlert, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RiskBadge } from "@/components/RiskBadge";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { Progress } from "@/components/ui/progress";
import { generateReportPdf } from "@/lib/api";

export default function AnalysisResult() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  
  // Use location state or fallback to null
  const data = location.state?.result;
  const originalText = location.state?.originalText || "";

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">No Analysis Found</h2>
        <p className="text-muted-foreground">Please start a new scan from the analyzer page.</p>
        <Button onClick={() => navigate("/")} className="gradient-primary text-primary-foreground border-none">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Analyzer
        </Button>
      </div>
    );
  }

  const riskLevelLower = data.risk_level.toLowerCase() as "high" | "medium" | "low" | "safe";
  const patterns = data.patterns ?? [];
  const recommendations = data.recommendations ?? [];
  const signals = data.detected_signals ?? [];
  const breakdown = data.breakdown;
  const userImpact = data.user_impact;
  const deceptionScore = data.deception_score ?? Math.max(0, 100 - data.ethics_score);

  const handleCopy = () => {
    navigator.clipboard.writeText(originalText);
    toast({
      title: "Copied!",
      description: "Original text copied to clipboard.",
    });
  };

  const handleGenerateReport = async () => {
    setIsGeneratingPdf(true);
    try {
      const blob = await generateReportPdf({
        scanId: data.id,
        text: data.text,
        report: data,
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `lumina-report-${data.id ?? "analysis"}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast({
        title: "Report Ready",
        description: "Your PDF report has been downloaded.",
      });
    } catch (error: any) {
      toast({
        title: "PDF Generation Failed",
        description: error.message || "Unable to generate the PDF report right now.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Badge className="gradient-primary text-primary-foreground border-none text-xs">SCAN COMPLETE</Badge>
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-widest">Analysis v2.4</span>
        </div>
        <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="text-muted-foreground">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <RiskBadge level={riskLevelLower} className="px-3" />
              <div className="h-1 w-1 rounded-full bg-muted-foreground/30" />
              <span className="text-xs font-bold text-muted-foreground tracking-tighter uppercase">Intelligence Report</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Dark Pattern Dissection.
            </h1>
            <p className="text-muted-foreground mt-2 leading-relaxed">
              Our AI analysis of the provided text has flagged manipulative strategies. Below is a breakdown of the detected psychological triggers.
            </p>
          </div>

          {/* Highlighted text card */}
          <Card className="p-6 shadow-card border border-border overflow-hidden relative">
            <div className={`absolute top-0 left-0 w-1 h-full ${
              riskLevelLower === 'high' ? 'bg-destructive' : riskLevelLower === 'medium' ? 'bg-warning' : 'bg-primary'
            }`} />
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-primary" />
                Detected Anomalies
              </h3>
              <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8 text-muted-foreground">
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            {/* Render highlighted HTML from backend */}
            <div 
              className="text-lg text-foreground leading-relaxed font-medium bg-muted/20 p-4 rounded-xl border border-border/50"
              dangerouslySetInnerHTML={{ __html: data.highlighted_text }} 
            />
          </Card>

          {/* Patterns and Ethics Score */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-5 border border-border shadow-soft">
              <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">Deception Score</h4>
              <div className="flex items-end gap-3 mb-2">
                <span className="text-4xl font-black text-foreground">{deceptionScore}/100</span>
                <span className="text-xs text-muted-foreground mb-1.5 font-medium">Balanced Risk Estimate</span>
              </div>
              <Progress value={deceptionScore} className="h-2" />
              <p className="text-[10px] text-muted-foreground mt-3 italic leading-tight">
                * Score weighs the number, strength, and likely impact of detected psychological signals.
              </p>
            </Card>

            <Card className="p-5 border border-border shadow-soft">
              <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">Patterns Detected</h4>
              <div className="flex flex-wrap gap-2">
                {patterns.length > 0 ? (
                  patterns.map((pattern: string, i: number) => (
                    <Badge key={i} variant="secondary" className="px-3 py-1 bg-primary/5 text-primary border-primary/10">
                      {pattern}
                    </Badge>
                  ))
                ) : (
                  <div className="flex items-center gap-2 text-primary">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-sm font-medium">No Deception Detected</span>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* AI Explanation */}
          <Card className="p-5 bg-muted/30 border border-border border-dashed">
            <h3 className="font-bold text-sm text-foreground mb-3 uppercase tracking-wider">AI Forensic Explanation</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {data.explanation}
            </p>
          </Card>

          {data.reasoning ? (
            <Card className="p-5 border border-border shadow-soft">
              <h3 className="font-bold text-sm text-foreground mb-3 uppercase tracking-wider">Reasoning</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{data.reasoning}</p>
            </Card>
          ) : null}

          {signals.length > 0 ? (
            <Card className="p-5 border border-border shadow-soft">
              <h3 className="font-bold text-sm text-foreground mb-4 uppercase tracking-wider">Detected Signals</h3>
              <div className="space-y-3">
                {signals.map((item, index) => (
                  <div key={`${item.signal}-${index}`} className="rounded-xl border border-border/70 bg-muted/20 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold text-foreground">{item.signal}</p>
                      <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/15">
                        {item.strength}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm text-foreground">"{item.phrase}"</p>
                    <p className="mt-2 text-sm text-muted-foreground">{item.why_it_matters}</p>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          {breakdown ? (
            <Card className="p-5 border border-border shadow-soft">
              <h3 className="font-bold text-sm text-foreground mb-4 uppercase tracking-wider">Breakdown Visualization</h3>
              <div className="space-y-4">
                {Object.entries(breakdown).map(([label, value]) => (
                  <div key={label}>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-foreground font-medium">{label}</span>
                      <span className="text-muted-foreground">{value}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          {data.honest_rewrite ? (
            <Card className="p-5 border border-border shadow-soft">
              <h3 className="font-bold text-sm text-foreground mb-3 uppercase tracking-wider">Honest Rewrite</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{data.honest_rewrite}</p>
            </Card>
          ) : null}
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          <Card className="p-6 shadow-card border border-border flex flex-col items-center text-center">
            <h3 className="font-bold mb-4 text-foreground uppercase tracking-widest text-xs">Risk Assessment</h3>
            <div className={`w-32 h-32 rounded-full border-4 flex items-center justify-center mb-4 ${
              riskLevelLower === 'high' ? 'border-destructive/20' : riskLevelLower === 'medium' ? 'border-warning/20' : 'border-primary/20'
            }`}>
              <div className={`w-28 h-28 rounded-full flex flex-col items-center justify-center ${
                riskLevelLower === 'high' ? 'bg-destructive/10' : riskLevelLower === 'medium' ? 'bg-warning/10' : 'bg-primary/10'
              }`}>
                <span className={`text-2xl font-black ${
                  riskLevelLower === 'high' ? 'text-destructive' : riskLevelLower === 'medium' ? 'text-warning-foreground' : 'text-primary'
                }`}>
                  {data.risk_level}
                </span>
                <span className="text-[10px] text-muted-foreground font-bold tracking-tighter uppercase mt-1">Urgency Level</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground px-4 italic leading-relaxed">
              "Lumina Intelligence detects psychological leverage points in digital interfaces."
            </p>
          </Card>

          <Card className="p-5 border border-border shadow-soft">
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">User Impact</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Confusion</span>
                <span className="font-semibold text-foreground">{userImpact?.confusion ?? "Low"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Pressure</span>
                <span className="font-semibold text-foreground">{userImpact?.pressure ?? "Low"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Trust</span>
                <span className="font-semibold text-foreground">{userImpact?.trust ?? "High"}</span>
              </div>
            </div>
          </Card>

          <Card className="p-5 border border-border shadow-soft">
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">Intent Classification</h4>
            <div className="space-y-2">
              <p className="text-lg font-bold text-foreground">{data.intent ?? "Neutral"}</p>
              <p className="text-sm text-muted-foreground">AI Confidence: {data.ai_confidence ?? 0}%</p>
            </div>
          </Card>

          <Card className="p-5 bg-foreground text-primary-foreground border-none">
            <h4 className="text-xs font-bold mb-4 flex items-center gap-2 text-primary opacity-90 uppercase tracking-widest">Next Protocols</h4>
            <div className="space-y-4 text-xs">
              {recommendations.length > 0 ? (
                recommendations.map((recommendation: string, index: number) => (
                  <div key={recommendation} className="flex gap-3">
                    <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                      {index + 1}
                    </span>
                    <p className="opacity-80">{recommendation}</p>
                  </div>
                ))
              ) : (
                <div className="flex gap-3">
                  <span className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">1</span>
                  <p className="opacity-80">Rewrite content to prioritize user autonomy.</p>
                </div>
              )}
            </div>
          </Card>

          <Button variant="outline" className="w-full border-border hover:bg-muted/30" onClick={() => navigate("/")}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Start New Audit
          </Button>

          <Button
            className="w-full gradient-primary text-primary-foreground border-none shadow-elevated"
            onClick={handleGenerateReport}
            disabled={isGeneratingPdf}
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating Report...
              </>
            ) : (
              <>
                <FileDown className="w-4 h-4 mr-2" /> Generate Full Report (.pdf)
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
