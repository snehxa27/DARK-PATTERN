import { useState } from "react";
import { Shield, CheckCircle, Copy, Code, ArrowRight, Loader2, Globe } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { analyzeUrl } from "@/lib/api";

export default function BadgeGenerator() {
  const [url, setUrl] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [certifiedScore, setCertifiedScore] = useState<number | null>(null);
  const { toast } = useToast();

  const handleVerify = async () => {
    if (!url || !url.startsWith("http")) {
      toast({ title: "Invalid URL", description: "Please enter a valid website URL.", variant: "destructive" });
      return;
    }
    setIsScanning(true);
    setCertifiedScore(null);
    try {
      const result = await analyzeUrl(url);
      if (result.ethics_score >= 90) {
        setCertifiedScore(result.ethics_score);
        toast({ title: "Certification Approved!", description: "Your site meets our Ethical UX standards.", variant: "default" });
      } else {
        toast({ title: "Certification Denied", description: `Score was ${result.ethics_score}%. Minimum 90% required.`, variant: "destructive" });
      }
    } catch (e: any) {
      toast({ title: "Verification Failed", description: e.message, variant: "destructive" });
    } finally {
      setIsScanning(false);
    }
  };

  const badgeCode = `<div style="padding: 12px 20px; border-radius: 12px; background: linear-gradient(135deg, #0f172a, #1a1a2e); border: 2px solid #7c3aed; color: #fff; display: inline-flex; items-center: center; gap: 10px; font-family: sans-serif; box-shadow: 0 4px 20px rgba(124, 58, 237, 0.4);">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
  <div style="display: flex; flex-direction: column;">
    <span style="font-size: 10px; font-weight: 800; letter-spacing: 0.1em; color: rgba(255,255,255,0.6); text-transform: uppercase;">Lumina Verified</span>
    <span style="font-size: 14px; font-weight: 700;">Ethical UX Certificate</span>
  </div>
</div>`;

  const copyCode = () => {
    navigator.clipboard.writeText(badgeCode);
    toast({ title: "Code Copied!", description: "HTML snippet saved to clipboard." });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 fade-in-up">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold uppercase tracking-widest">
          Certification Program
        </div>
        <h1 className="text-5xl font-black tracking-tight">Protect Your Brand Integrity.</h1>
        <p className="text-xl text-muted-foreground mx-auto max-w-2xl">
          Get certified as an Ethical UX provider and display our trust badge on your checkout pages.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <Card className="p-8 glass-card border-border shadow-elevated">
            <h3 className="font-bold text-xl mb-4">Start Verification</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-muted-foreground">DOMAIN URL</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="https://your-site.com" 
                    className="pl-10 h-12 bg-background/50 border-border focus:ring-primary"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>
              </div>
              <Button 
                className="w-full h-12 gradient-primary text-primary-foreground font-bold hover-lift"
                onClick={handleVerify}
                disabled={isScanning}
              >
                {isScanning ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Shield className="w-5 h-5 mr-2" />}
                {isScanning ? "Deep Scanning DOM..." : "Audit & Certify"}
              </Button>
            </div>
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-muted/30 rounded-xl border border-border">
              <CheckCircle className="w-5 h-5 text-success mb-2" />
              <p className="text-sm font-bold">90%+ Score</p>
              <p className="text-xs text-muted-foreground">Highly ethical patterns required</p>
            </div>
            <div className="p-4 bg-muted/30 rounded-xl border border-border">
              <CheckCircle className="w-5 h-5 text-success mb-2" />
              <p className="text-sm font-bold">Live Monitoring</p>
              <p className="text-xs text-muted-foreground">Badge resets if score drops</p>
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <div className={`relative transition-all duration-700 ${certifiedScore ? 'scale-110' : 'scale-90 opacity-50 blur-[2px]'}`}>
            {/* Badge Preview */}
            <div className="p-10 glass-card rounded-[2rem] border-primary/30 flex flex-col items-center text-center space-y-6 shadow-[0_0_50px_rgba(124,58,237,0.2)]">
              <div className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center shadow-elevated">
                <Shield className="w-12 h-12 text-primary-foreground" />
              </div>
              <div>
                <h4 className="text-2xl font-black text-foreground">Verified Ethical</h4>
                <p className="text-sm text-muted-foreground uppercase tracking-widest font-bold mt-1">Lumina Certificate</p>
              </div>
              
              {certifiedScore ? (
                <div className="space-y-4 animate-in fade-in zoom-in duration-500">
                  <div className="p-4 bg-success/10 text-success border border-success/20 rounded-xl font-mono text-sm">
                    CERTIFICATE ID: #ETH-{Math.floor(Math.random() * 999999)}
                  </div>
                  <Button variant="outline" className="w-full gap-2 hover-lift" onClick={copyCode}>
                    <Code className="w-4 h-4" /> Copy Embed Code
                  </Button>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground max-w-[180px]">Scan your domain to unlock your official verification badge.</p>
              )}
            </div>
            {!certifiedScore && !isScanning && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="px-4 py-2 bg-primary/20 text-primary rounded-lg border border-primary/30 backdrop-blur-md font-bold text-sm">
                  AWAITING SCAN
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
