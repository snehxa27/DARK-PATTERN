import { useState } from "react";
import { Sparkles, ArrowRight, ShieldCheck, AlertTriangle, Copy, Code, Layout, Terminal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

// Simple mapping to visual mockups
const getVisualComponent = (type: "toxic" | "ethical", text: string) => {
  if (type === "toxic") {
    return (
      <div className="flex flex-col items-center p-8 bg-destructive/5 rounded-2xl border-2 border-dashed border-destructive/20 relative overflow-hidden group">
        <div className="absolute top-2 right-2 p-1 bg-destructive/10 text-destructive rounded-full">
          <AlertTriangle className="w-3 h-3" />
        </div>
        <h4 className="font-bold text-destructive mb-4 uppercase tracking-tighter">Manipulation Active</h4>
        <div className="flex flex-col gap-3 w-full">
          <button className="w-full py-3 bg-destructive text-white font-bold rounded-lg shadow-lg hover:scale-[1.02] transition-transform">
            {text}
          </button>
          <button className="w-full py-1 text-xs text-muted-foreground underline decoration-destructive/30 hover:text-destructive">
            No, I prefer losing this opportunity
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center p-8 bg-success/5 rounded-2xl border-2 border-success/20 relative overflow-hidden group">
       <div className="absolute top-2 right-2 p-1 bg-success/10 text-success rounded-full">
          <ShieldCheck className="w-3 h-3" />
        </div>
      <h4 className="font-bold text-success mb-4 uppercase tracking-tighter">Transparency Active</h4>
      <div className="flex flex-row gap-3 w-full">
        <button className="flex-1 py-3 bg-background border border-border text-foreground font-semibold rounded-lg hover:bg-muted/50 transition-colors">
          Cancel
        </button>
        <button className="flex-1 py-3 bg-primary text-white font-bold rounded-lg shadow-lg hover:scale-[1.02] transition-transform">
          {text}
        </button>
      </div>
    </div>
  );
};

export default function UIRewriter() {
  const [inputText, setInputText] = useState("");
  const [rewriteData, setRewriteData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleRewrite = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    try {
      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5001";
      const resp = await fetch(`${apiBase}/rewrite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText }),
      });
      const data = await resp.json();
      setRewriteData(data);
    } catch (e) {
      toast({ title: "Rewrite Failed", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const copyCSS = () => {
    const css = `.ethical-btn {
  background: var(--primary);
  color: white;
  padding: 12px 24px;
  border-radius: 8px;
  font-weight: 700;
  transition: all 0.2s;
}
.ethical-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}`;
    navigator.clipboard.writeText(css);
    toast({ title: "CSS Copied!" });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 fade-in-up">
      <div className="flex flex-col items-center text-center space-y-4">
        <Layout className="w-12 h-12 text-primary" />
        <h1 className="text-4xl font-black tracking-tight">Visual UX Fixer</h1>
        <p className="text-muted-foreground max-w-xl text-lg">
          Paste deceptive copy to transform toxic interface components into crystal-clear, ethical designs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-4">
          <Card className="p-6 glass-card border-border">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Terminal className="w-4 h-4" /> Input Toxic Copy
            </h3>
            <textarea 
              className="w-full h-32 bg-background/50 border border-border p-4 rounded-xl text-sm outline-none focus:ring-1 focus:ring-primary"
              placeholder="e.g., 'Warning! 3 items left - Checkout Now!'"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <Button 
              className="w-full mt-4 gradient-primary text-white font-bold hover-lift"
              onClick={handleRewrite}
              disabled={isLoading || !inputText}
            >
              {isLoading ? "Generating Components..." : "Generate Ethics Fix"}
            </Button>
          </Card>

          {rewriteData && (
            <Card className="p-6 glass-card border-border border-l-4 border-l-success animate-in slide-in-from-left duration-500">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Change Rationale</h4>
              <p className="text-sm font-medium leading-relaxed">{rewriteData.change_summary}</p>
            </Card>
          )}
        </div>

        <div className="lg:col-span-2">
          {rewriteData ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start animate-in fade-in zoom-in duration-500">
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-destructive flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-destructive" /> Toxic Original
                </span>
                {getVisualComponent("toxic", rewriteData.original_text)}
              </div>
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-widest text-success flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-success animate-pulse" /> Ethical Rewrite
                </span>
                {getVisualComponent("ethical", rewriteData.honest_version)}
                <Button variant="ghost" className="w-full border-border hover:bg-primary/5 text-primary text-xs font-bold gap-2" onClick={copyCSS}>
                  <Code className="w-4 h-4" /> COPY ETHICAL CSS
                </Button>
              </div>
            </div>
          ) : (
            <div className="h-[400px] border-2 border-dashed border-border rounded-3xl flex flex-col items-center justify-center text-muted-foreground p-10 text-center">
              <Sparkles className="w-12 h-12 mb-4 opacity-20" />
              <p className="text-lg font-bold opacity-30">Awaiting Component Mapping...</p>
              <p className="text-sm opacity-20 max-w-xs mt-2">Enter dark pattern text on the left to see the visual transformation.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
