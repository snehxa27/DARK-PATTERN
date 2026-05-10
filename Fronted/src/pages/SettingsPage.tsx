import { Settings as SettingsIcon, Bell, User, Shield, Palette } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export default function SettingsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and application preferences.</p>
      </div>

      <Card className="p-5 shadow-card border border-border space-y-4">
        <h3 className="font-bold text-foreground flex items-center gap-2"><Bell className="w-4 h-4 text-primary" /> Notifications</h3>
        <div className="flex items-center justify-between">
          <Label>Email alerts for high-risk detections</Label>
          <Switch defaultChecked />
        </div>
        <div className="flex items-center justify-between">
          <Label>Weekly scan summary</Label>
          <Switch defaultChecked />
        </div>
      </Card>

      <Card className="p-5 shadow-card border border-border space-y-4">
        <h3 className="font-bold text-foreground flex items-center gap-2"><Shield className="w-4 h-4 text-primary" /> Detection Sensitivity</h3>
        <div className="flex items-center justify-between">
          <Label>Flag medium-risk patterns</Label>
          <Switch defaultChecked />
        </div>
        <div className="flex items-center justify-between">
          <Label>Auto-generate rewrites</Label>
          <Switch />
        </div>
      </Card>

      <Card className="p-5 shadow-card border border-border space-y-4">
        <h3 className="font-bold text-foreground flex items-center gap-2"><User className="w-4 h-4 text-primary" /> Profile</h3>
        <p className="text-sm text-muted-foreground">Signed in as <span className="font-medium text-foreground">researcher@lumina.ai</span></p>
      </Card>
    </div>
  );
}
