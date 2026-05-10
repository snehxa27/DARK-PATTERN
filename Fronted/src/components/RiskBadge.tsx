import { cn } from "@/lib/utils";

type RiskLevel = "high" | "medium" | "low" | "safe";

const config: Record<RiskLevel, { label: string; className: string }> = {
  high: { label: "High Risk", className: "bg-destructive/10 text-destructive border-destructive/20" },
  medium: { label: "Medium", className: "bg-warning/10 text-warning-foreground border-warning/20" },
  low: { label: "Low", className: "bg-success/10 text-success border-success/20" },
  safe: { label: "Safe Pattern", className: "bg-success/10 text-success border-success/20" },
};

export function RiskBadge({ level, className }: { level: RiskLevel; className?: string }) {
  const c = config[level];
  return (
    <span className={cn("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border", c.className, className)}>
      {c.label}
    </span>
  );
}
