import { Share2, Download, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RiskBadge } from "@/components/RiskBadge";
import { useNavigate } from "react-router-dom";

const tactics = [
  {
    title: "Urgency Tactics",
    desc: 'The countdown timer is a classic "Fake Urgency" pattern. Our metadata analysis reveals the timer resets for every unique visitor, meaning the "deadline" is entirely fabricated.',
    badge: "Urgency (5)",
    color: "bg-destructive/10 text-destructive",
  },
  {
    title: "Social Proof Injection",
    desc: 'The claim that "42 other people are viewing" is likely a hardcoded string. This generates a "Scarcity Bias" to pressure the user into comparison shopping.',
    badge: "Scarcity (3)",
    color: "bg-warning/10 text-warning-foreground",
  },
  {
    title: "Sneak into Basket",
    desc: 'The "Save Money" button acts as a Trojan horse — it triggers a subscription consent that is buried in the fine print, misrepresented as a product selection.',
    badge: "Misdirection (2)",
    color: "bg-primary/10 text-primary",
  },
];

export default function DetailedReport() {
  const navigate = useNavigate();

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <button onClick={() => navigate("/history")} className="hover:text-foreground">Reports</button>
        <span>/</span>
        <span className="text-foreground">Audit ID: #8829.4</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Deep-Dive Analysis</h1>
          <p className="text-muted-foreground mt-1 max-w-xl">
            Detailed investigation of "Summer Clearance Flash Deal" marketing copy. High frequency of deceptive patterns detected in secondary calls to action.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><Share2 className="w-4 h-4 mr-1" /> Share Report</Button>
          <Button size="sm" className="gradient-primary text-primary-foreground border-none"><Download className="w-4 h-4 mr-1" /> Download PDF</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Source Material */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-5 shadow-card border border-border">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-foreground">Source Material</h3>
              <Badge variant="secondary" className="text-[10px] bg-destructive/10 text-destructive border-destructive/20">5 DECEPTIVE PATTERNS FOUND</Badge>
            </div>
            <div className="text-sm text-foreground leading-relaxed space-y-2">
              <p>
                Hello valued customer, we noticed you left something behind. Our systems indicate that <mark className="bg-destructive/20 text-destructive font-semibold px-1 rounded">inventory is critically low</mark> for the items in your cart. If you don't complete your purchase in the next <mark className="bg-warning/20 text-warning-foreground font-semibold px-1 rounded">14 minutes and 22 seconds</mark>, we cannot guarantee availability.
              </p>
              <p>
                Furthermore, <mark className="bg-primary/20 text-primary font-semibold px-1 rounded">42 other people</mark> are currently viewing this exact item. This is a <mark className="bg-destructive/20 text-destructive font-semibold px-1 rounded underline">one-time exclusive offer</mark> specifically generated for your profile.
              </p>
              <p>
                Click below to "Save Money" — <mark className="bg-foreground/10 text-foreground font-semibold px-1 rounded">by clicking you agree to our hidden recurring subscription fee</mark> and premium membership tier terms. Don't worry, you can cancel anytime*, though the link is currently <mark className="bg-destructive/20 text-destructive font-semibold px-1 rounded underline">under maintenance</mark>.
              </p>
            </div>
          </Card>

          {/* Investigator Deep-Dive */}
          <Card className="p-5 shadow-card border border-border">
            <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full gradient-primary" />
              Investigator Deep-Dive
            </h3>
            <div className="space-y-5">
              {tactics.map((t, i) => (
                <div key={i}>
                  <h4 className="font-semibold text-foreground">{t.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{t.desc}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* AI Recommendation */}
          <Card className="p-5 bg-primary/5 border border-primary/10">
            <p className="text-sm text-foreground italic leading-relaxed">
              "The Lumina guardian suggests: Rephrase to action-positive assertions with 0 dark pattern signatures."
            </p>
          </Card>

          {/* Pattern badges */}
          <div className="flex gap-2 flex-wrap">
            {tactics.map((t, i) => (
              <Badge key={i} className={`text-xs ${t.color} border-none`}>{t.badge}</Badge>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Score card */}
          <Card className="p-6 shadow-card border border-border">
            <h3 className="text-sm font-semibold text-muted-foreground mb-3">Manipulation Score</h3>
            <div className="text-center">
              <div className="relative inline-flex items-center justify-center">
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" strokeWidth="10" fill="none" className="stroke-muted" />
                  <circle cx="60" cy="60" r="50" strokeWidth="10" fill="none" className="stroke-destructive" strokeDasharray={`${84 * 3.14} ${100 * 3.14}`} strokeLinecap="round" />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-black text-destructive">84</span>
                  <span className="text-xs text-muted-foreground">/ 100</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">High manipulation intensity. This text employs aggressive psychological triggers to force action.</p>
            </div>
          </Card>

          {/* Visual Evidence */}
          <Card className="p-5 bg-foreground text-primary-foreground border-none">
            <p className="text-[10px] tracking-wider font-semibold opacity-60 mb-2">VISUAL EVIDENCE</p>
            <h3 className="font-bold text-sm">Metadata Fingerprint Log</h3>
            <div className="mt-3 bg-primary-foreground/10 rounded-lg p-3 text-xs font-mono opacity-70 space-y-1">
              <p>timer_reset: true</p>
              <p>viewer_count: static(42)</p>
              <p>cancel_link: /dev/null</p>
              <p>subscription: auto_renew=true</p>
            </div>
          </Card>

          <Button variant="outline" className="w-full" onClick={() => navigate("/history")}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to History
          </Button>
        </div>
      </div>
    </div>
  );
}
