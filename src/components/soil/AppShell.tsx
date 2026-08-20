import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Beaker,
  Bot,
  Building2,
  ClipboardList,
  FileText,
  FlaskConical,
  Gauge,
  History,
  LayoutDashboard,
  LineChart,
  LogOut,
  MapPinned,
  Menu,
  Settings,
  ShieldCheck,
  Sprout,
  User,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { notifications, farmer } from "@/lib/mock-data";

type NavItem = { to: string; label: string; icon: LucideIcon };

const farmerNav: NavItem[] = [
  { to: "/farmer/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/farmer/fields", label: "My Fields", icon: MapPinned },
  { to: "/farmer/tests", label: "Soil Tests", icon: FlaskConical },
  { to: "/farmer/reports", label: "Soil Health Card", icon: FileText },
  { to: "/farmer/analytics", label: "Soil Analytics", icon: LineChart },
  { to: "/farmer/recommendations", label: "Recommendations", icon: Sprout },
  { to: "/farmer/ai-assistant", label: "AI Assistant", icon: Bot },
  { to: "/farmer/profile", label: "Profile", icon: User },
];

const labNav: NavItem[] = [
  { to: "/lab/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/lab/samples", label: "Soil Samples", icon: Beaker },
  { to: "/lab/results", label: "Enter Results", icon: ClipboardList },
];

const adminNav: NavItem[] = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/users", label: "User Management", icon: Users },
  { to: "/admin/laboratories", label: "Laboratories", icon: Building2 },
  { to: "/admin/reports", label: "Soil Reports", icon: FileText },
  { to: "/admin/analytics", label: "Analytics", icon: LineChart },
];

const roleConfig = {
  farmer: {
    nav: farmerNav,
    label: "Farmer workspace",
    user: farmer.name,
    initials: "RK",
    icon: Gauge,
  },
  lab: {
    nav: labNav,
    label: "Laboratory workspace",
    user: "Dr. Meena Sharma",
    initials: "MS",
    icon: FlaskConical,
  },
  admin: {
    nav: adminNav,
    label: "Administration",
    user: "System Administrator",
    initials: "SA",
    icon: ShieldCheck,
  },
} as const;

export type ShellRole = keyof typeof roleConfig;

function NavLinks({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active = pathname === item.to;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              active && "bg-sidebar-accent text-sidebar-accent-foreground",
            )}
          >
            <item.icon className={cn("size-4.5 shrink-0", active && "text-sidebar-primary")} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarBody({ role, onNavigate }: { role: ShellRole; onNavigate?: () => void }) {
  const cfg = roleConfig[role];
  return (
    <div className="flex h-full flex-col bg-sidebar">
      <div className="flex items-center gap-2.5 border-b border-sidebar-border px-5 py-4">
        <span className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Sprout className="size-5" />
        </span>
        <span className="flex flex-col leading-none">
          <span className="text-base font-extrabold tracking-tight text-sidebar-foreground">
            SoilSmart
          </span>
          <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-sidebar-foreground/55">
            {cfg.label}
          </span>
        </span>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <NavLinks items={cfg.nav} onNavigate={onNavigate} />
      </div>
      <div className="border-t border-sidebar-border p-3">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <LogOut className="size-4.5" />
          Sign out
        </Link>
      </div>
    </div>
  );
}

export function AppShell({ role, children }: { role: ShellRole; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const cfg = roleConfig[role];

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-sidebar-border lg:block">
        <SidebarBody role={role} />
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur sm:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-sidebar-border p-0">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <SidebarBody role={role} onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>

          <Link to="/" className="lg:hidden">
            <Logo />
          </Link>

          <div className="ml-auto flex items-center gap-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
                  <Bell className="size-5" />
                  <span className="absolute right-2 top-2 size-2 rounded-full bg-primary" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {notifications.map((n) => (
                  <DropdownMenuItem key={n.id} className="flex flex-col items-start gap-0.5 py-2.5">
                    <span className="text-sm font-medium">{n.title}</span>
                    <span className="text-xs text-muted-foreground">
                      {n.detail} · {n.time}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-10 gap-2 px-2">
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                      {cfg.initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden text-sm font-medium sm:inline">{cfg.user}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="flex items-center gap-2">
                  <cfg.icon className="size-4 text-primary" />
                  {cfg.label}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {role === "farmer" ? (
                  <DropdownMenuItem asChild>
                    <Link to="/app/profile">
                      <User className="size-4" /> Profile
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem>
                  <Settings className="size-4" /> Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/">
                    <LogOut className="size-4" /> Sign out
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
