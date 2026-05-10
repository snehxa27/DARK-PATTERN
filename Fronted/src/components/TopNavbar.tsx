import { Bell, Search, Settings } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";

export function TopNavbar() {
  return (
    <header className="h-14 border-b border-border flex items-center justify-between px-4 bg-card/50 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search scans, patterns, or data..."
            className="w-80 pl-9 h-9 bg-muted/50 border-none text-sm"
          />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors">
          <Bell className="w-4 h-4" />
        </button>
        <button className="w-9 h-9 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors">
          <Settings className="w-4 h-4" />
        </button>
        <Avatar className="w-8 h-8">
          <AvatarFallback className="gradient-primary text-primary-foreground text-xs font-semibold">LI</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
