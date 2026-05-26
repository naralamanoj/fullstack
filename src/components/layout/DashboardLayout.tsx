import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Activity,
  BarChart3,
  Bell,
  Brain,
  FileText,
  LayoutDashboard,
  LogOut,
  Search,
  Settings,
  Shield,
  Users,
} from "lucide-react";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/insights", label: "AI Insights", icon: Brain },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/team", label: "Team", icon: Users },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/admin", label: "Admin", icon: Shield },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { count } = await supabase
        .from("notifications")
        .select("*", { count: "exact", head: true })
        .eq("read", false);
      setUnread(count ?? 0);
    };
    load();
    const ch = supabase
      .channel("notif-layout")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications" },
        (payload) => {
          setUnread((u) => u + 1);
          const n: any = payload.new;
          toast(n.title, { description: n.message });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [user]);

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">Loading…</div>
    );
  }

  const initials = (user.email ?? "U").slice(0, 2).toUpperCase();

  return (
    <div className="flex min-h-screen bg-[#0a0a1a] selection:bg-indigo-500/30">
      {/* Sidebar background decorative element */}
      <div className="fixed inset-y-0 left-0 w-64 bg-gradient-to-r from-indigo-500/5 to-transparent pointer-events-none" />

      <aside className="hidden w-64 shrink-0 flex-col border-r border-indigo-500/10 bg-black/40 backdrop-blur-xl md:flex z-20">
        <div className="flex h-16 items-center gap-3 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-600/20">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-white">Insight Flow</span>
            <span className="text-[10px] uppercase tracking-wider text-indigo-400 font-bold">Analytics</span>
          </div>
        </div>

        <div className="mt-8 px-4 mb-4">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Main Menu</p>
          <nav className="space-y-1">
            {NAV.slice(0, 4).map(({ to, label, icon: Icon }) => {
              const active = loc.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${active
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                    }`}
                >
                  <Icon className={`h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110 ${active ? "text-white" : "text-zinc-500 group-hover:text-indigo-400"}`} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="px-4 mb-auto">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">Organization</p>
          <nav className="space-y-1">
            {NAV.slice(4).map(({ to, label, icon: Icon }) => {
              const active = loc.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${active
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                    }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110 ${active ? "text-white" : "text-zinc-500 group-hover:text-indigo-400"}`} />
                    {label}
                  </span>
                  {label === "Notifications" && unread > 0 && (
                    <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-indigo-500 px-1.5 text-[10px] font-bold text-white ring-2 ring-black">
                      {unread}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-indigo-500/10">
          <button
            onClick={async () => {
              await signOut();
              navigate({ to: "/" });
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-400 transition-all hover:bg-rose-500/10 hover:text-rose-400"
          >
            <LogOut className="h-4.5 w-4.5" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col z-10">
        <header className="flex h-16 items-center justify-between border-b border-white/5 bg-black/20 backdrop-blur-md px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative group max-w-md w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500 group-focus-within:text-indigo-400 transition-colors" />
              <input
                placeholder="Search analytics, reports, users..."
                className="w-full rounded-xl border border-white/5 bg-white/5 py-2 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/notifications" className="relative group rounded-xl border border-white/5 bg-white/5 p-2.5 text-zinc-400 transition-all hover:bg-white/10 hover:text-white">
              <Bell className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-indigo-500 ring-2 ring-black animate-pulse" />
              )}
            </Link>

            <div className="h-8 w-[1px] bg-white/5 mx-1" />

            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="flex flex-col items-end mr-1">
                <span className="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors capitalize">
                  {user.email?.split("@")[0]}
                </span>
                <span className="text-[10px] text-zinc-500 font-medium">Super Admin</span>
              </div>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 shadow-md shadow-indigo-600/20 text-xs font-bold text-white group-hover:scale-105 transition-transform">
                {initials}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 relative">
          {/* Main content background decorative element */}
          <div className="absolute top-0 right-0 h-[400px] w-[400px] bg-indigo-600/5 blur-[120px] rounded-full -mr-48 -mt-48 pointer-events-none" />

          <div className="relative z-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export async function logActivity(action: string, details: any = {}) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return;
  await supabase.from("activity_logs").insert({ user_id: u.user.id, action, details });
}

export async function notifySelf(title: string, message: string, severity = "info") {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return;
  await supabase.from("notifications").insert({ user_id: u.user.id, title, message, severity });
}

export { toast };
