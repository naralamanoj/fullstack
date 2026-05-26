import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Database, Server, Shield, Users } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: () => (
    <DashboardLayout>
      <Admin />
    </DashboardLayout>
  ),
});

function Admin() {
  const [stats, setStats] = useState({ users: 0, events: 0, kpis: 0, notifs: 0 });
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const [u, e, k, n, l] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("analytics_events").select("*", { count: "exact", head: true }),
        supabase.from("kpi_snapshots").select("*", { count: "exact", head: true }),
        supabase.from("notifications").select("*", { count: "exact", head: true }),
        supabase
          .from("activity_logs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(20),
      ]);
      setStats({
        users: u.count ?? 0,
        events: e.count ?? 0,
        kpis: k.count ?? 0,
        notifs: n.count ?? 0,
      });
      setLogs(l.data ?? []);
    })();
  }, []);

  const cards = [
    { label: "Users", value: stats.users, icon: Users },
    { label: "Events", value: stats.events, icon: Database },
    { label: "KPI snapshots", value: stats.kpis, icon: Server },
    { label: "Notifications", value: stats.notifs, icon: Shield },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Admin Console</h1>
        <p className="text-sm text-muted-foreground">Platform monitoring and audit trails</p>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              {c.label}
              <c.icon className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="mt-2 text-2xl font-semibold">{c.value.toLocaleString()}</div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="border-b border-border p-4 font-semibold">Recent activity logs</div>
        <table className="w-full text-sm">
          <thead className="bg-accent/30 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Time</th>
              <th className="px-4 py-3 text-left">Action</th>
              <th className="px-4 py-3 text-left">Details</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-t border-border/40">
                <td className="px-4 py-2 text-muted-foreground">
                  {new Date(l.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-2">
                  <span className="rounded bg-indigo-600/20 px-2 py-0.5 text-xs text-indigo-300">
                    {l.action}
                  </span>
                </td>
                <td className="px-4 py-2 text-xs text-muted-foreground">
                  {JSON.stringify(l.details)}
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan={3} className="p-8 text-center text-sm text-muted-foreground">
                  No activity yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
