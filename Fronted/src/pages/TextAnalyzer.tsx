import { useState } from "react";
import { Sparkles, FileUp, Clock, AlertTriangle, Eye, MousePointerClick, Loader2, Globe, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { analyzeText, analyzeUrl } from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";

const examples = [
  { text: '"Only 1 left! Hurry!"', label: "FALSE SCARCITY", color: "text-destructive" },
  { text: '"You have 5 minutes to checkout"', label: "URGENCY PRESSURE", color: "text-warning" },
  { text: '"No, I prefer paying more."', label: "CONFIRMSHAMING", color: "text-destructive" },
];

const patternInfo = [
  { icon: AlertTriangle, title: "Sneaking", desc: "Adding extra items to a basket without consent. Highly deceptive.", color: "bg-destructive/10 text-destructive" },
  { icon: Eye, title: "Hidden Costs", desc: "Revealing mandatory fees only at the very final step of checkout.", color: "bg-warning/10 text-warning-foreground" },
  { icon: MousePointerClick, title: "Misdirection", desc: "Using visuals to steer users toward a specific, often pricier, action.", color: "bg-primary/10 text-primary" },
];

export default function TextAnalyzer() {
  const [mode, setMode] = useState<"text" | "url">("url");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleAnalyze = async () => {
    if (mode === "text" && !text.trim()) {
      toast({ title: "Input Required", description: "Please paste some text to analyze.", variant: "destructive" });
      return;
    }
    if (mode === "url" && (!url.trim() || !url.startsWith("http"))) {
      toast({ title: "Invalid URL", description: "Please enter a valid URL starting with http:// or https://", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const result = mode === "text" ? await analyzeText(text) : await analyzeUrl(url);
      navigate("/analysis", { state: { result, originalText: mode === "text" ? text : `Scraped from: ${url}` } });
    } catch (error: any) {
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze. Please check if the backend is running.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <Badge variant="secondary" className="mb-3 text-xs gradient-primary text-primary-foreground border-none">
          PATTERN RECOGNITION V3.4
        </Badge>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">
          Reveal the <em className="text-gradient not-italic font-black">Hidden</em> Intent.
        </h1>
        <p className="mt-3 text-muted-foreground max-w-lg leading-relaxed">
          Paste your interface copy, checkout strings, or marketing slogans. Lumina dissects linguistic traps and deceptive psychological triggers in real-time.
        </p>
      </div>

      {/* Analyzer section */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 fade-in-up" style={{animationDelay: '0.1s'}}>
        {/* Input area */}
        <Card className="lg:col-span-3 p-6 glass-card hover-lift border-border flex flex-col relative overflow-hidden">
          {isLoading && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center fade-in-up">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-t-2 border-r-2 border-primary animate-spin"></div>
                <Globe className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-primary w-6 h-6 animate-pulse" />
              </div>
              <p className="mt-4 font-bold text-lg text-primary animate-pulse">{mode === "url" ? "Crawling & Analyzing Domain..." : "Processing Text Vectors..."}</p>
            </div>
          )}
          
          <div className="flex bg-background/50 p-1 rounded-lg w-full mb-4 border border-border">
            <button 
              className={`flex-1 py-2 text-sm font-bold flex items-center justify-center gap-2 rounded-md transition-all ${mode === "url" ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setMode("url")}
            >
              <Globe className="w-4 h-4" /> Live URL Auditing
            </button>
            <button 
              className={`flex-1 py-2 text-sm font-bold flex items-center justify-center gap-2 rounded-md transition-all ${mode === "text" ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setMode("text")}
            >
              <FileText className="w-4 h-4" /> Text Snippet
            </button>
          </div>

          <div className="relative flex-grow">
            {mode === "text" ? (
              <textarea
                className="w-full h-40 resize-none bg-background/30 rounded-xl p-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 border border-border transition-all"
                placeholder="Paste website text here... e.g., 'Warning: This offer expires in 02:45!'"
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={isLoading}
              />
            ) : (
              <div className="w-full h-40 flex items-center bg-background/30 rounded-xl border border-border px-4 transition-all focus-within:ring-2 focus-within:ring-primary/50">
                <Globe className="w-5 h-5 text-muted-foreground mr-3" />
                <input
                  type="text"
                  className="w-full bg-transparent outline-none text-foreground text-sm font-medium placeholder:text-muted-foreground"
                  placeholder="https://example.com/checkout"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            )}
          </div>
          <div className="flex items-center justify-between mt-4">
            <div className="flex gap-4">
              <button className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50" disabled={isLoading}>
                <FileUp className="w-4 h-4" /> IMPORT FILE
              </button>
              <button className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50" disabled={isLoading}>
                <Clock className="w-4 h-4" /> RECENT SNIPPETS
              </button>
            </div>
            <Button 
              className="gradient-primary text-primary-foreground border-none font-bold hover-lift px-8"
              onClick={handleAnalyze}
              disabled={isLoading}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Analyze
            </Button>
          </div>
        </Card>

        {/* Examples panel */}
        <div className="lg:col-span-2 space-y-3">
          <p className="text-xs font-semibold text-muted-foreground tracking-wider flex items-center gap-2">
            <Sparkles className="w-3 h-3" /> TRY THESE EXAMPLES
          </p>
          {examples.map((ex, i) => (
            <Card 
              key={i} 
              className="p-4 shadow-card border border-border hover:shadow-elevated transition-shadow cursor-pointer"
              onClick={() => setText(ex.text)}
            >
              <p className="text-sm font-medium text-foreground">{ex.text}</p>
              <p className={`text-[10px] font-bold tracking-wider mt-1 ${ex.color}`}>{ex.label}</p>
            </Card>
          ))}
          <Card className="p-4 bg-foreground text-primary-foreground border-none">
            <p className="text-xs font-semibold mb-1">Expert Tip:</p>
            <p className="text-xs leading-relaxed opacity-80">
              Most dark patterns leverage "System 1" thinking — fast, instinctive, and emotional. Lumina forces "System 2" engagement through transparency.
            </p>
          </Card>
        </div>
      </div>

      {/* Live Intelligence Feed */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-foreground">Live Intelligence Feed</h2>
          <button className="text-sm text-primary font-medium hover:underline">Full Pattern Database →</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {patternInfo.map((p, i) => (
            <Card key={i} className="p-5 shadow-card border border-border hover:shadow-elevated transition-shadow">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${p.color}`}>
                <p.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-foreground">{p.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{p.desc}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between text-xs text-muted-foreground pt-8 border-t border-border">
        <p>© 2024 LUMINA SYSTEMS. ALL RIGHTS RESERVED.</p>
        <div className="flex gap-4">
          <span className="hover:text-foreground cursor-pointer">DOCUMENTATION</span>
          <span className="hover:text-foreground cursor-pointer">ETHICS PROTOCOL</span>
        </div>
      </footer>
    </div>
  );
}
