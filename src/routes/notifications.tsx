import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardLayout, notifySelf, toast } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { AlertTriangle, Bell, CheckCircle2, Info, Send } from "lucide-react";

export const Route = createFileRoute("/notifications")({
  component: () => (
    <DashboardLayout>
      <Notifications />
    </DashboardLayout>
  ),
});

function Notifications() {
  const [list, setList] = useState<any[]>([]);

  async function load() {
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    setList(data ?? []);
  }
  useEffect(() => {
    load();
    const ch = supabase
      .channel("notif-page")
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, () =>
        load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, []);

  async function markRead(id: string) {
    await supabase.from("notifications").update({ read: true }).eq("id", id);
  }
  async function markAll() {
    const ids = list.filter((n) => !n.read).map((n) => n.id);
    if (!ids.length) return;
    await supabase.from("notifications").update({ read: true }).in("id", ids);
    toast.success("Marked all as read");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-sm text-muted-foreground">Real-time alerts pushed via WebSockets</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={async () => {
              const samples = [
                {
                  t: "Revenue spike",
                  m: "Today's revenue is 23% above the 7-day average.",
                  s: "success",
                },
                {
                  t: "Bounce rate alert",
                  m: "Bounce rate exceeded 55% on /checkout.",
                  s: "warning",
                },
                { t: "New signup", m: "A new user just registered.", s: "info" },
                { t: "Security event", m: "Unusual login attempt detected.", s: "error" },
              ];
              const s = samples[Math.floor(Math.random() * samples.length)];
              await notifySelf(s.t, s.m, s.s);
            }}
            className="flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            <Send className="h-4 w-4" /> Send test alert
          </button>
          <button
            onClick={markAll}
            className="rounded-md border border-border px-4 py-2 text-sm hover:bg-accent"
          >
            Mark all read
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {list.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
            <Bell className="mx-auto mb-2 h-6 w-6" /> No notifications yet — try sending a test
            alert
          </div>
        )}
        {list.map((n) => (
          <div
            key={n.id}
            className={`flex items-start gap-3 rounded-xl border p-4 ${
              n.read ? "border-border bg-card/40" : "border-indigo-500/30 bg-indigo-500/5"
            }`}
          >
            <SeverityIcon s={n.severity} />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-medium">{n.title}</h3>
                {!n.read && <span className="h-2 w-2 rounded-full bg-indigo-500" />}
              </div>
              <p className="mt-0.5 text-sm text-muted-foreground">{n.message}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(n.created_at).toLocaleString()}
              </p>
            </div>
            {!n.read && (
              <button
                onClick={() => markRead(n.id)}
                className="text-xs text-indigo-400 hover:text-indigo-300"
              >
                Mark read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function SeverityIcon({ s }: { s: string }) {
  const cls = "h-5 w-5";
  if (s === "success") return <CheckCircle2 className={`${cls} text-emerald-400`} />;
  if (s === "warning") return <AlertTriangle className={`${cls} text-amber-400`} />;
  if (s === "error") return <AlertTriangle className={`${cls} text-rose-400`} />;
  return <Info className={`${cls} text-indigo-400`} />;
}
