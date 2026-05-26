import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Activity, BarChart3, Bell, Brain, ShieldCheck, Sparkles, Users, Zap } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && user) navigate({ to: "/dashboard" });
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-[#0a0a1a]">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-600">
            <Activity className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-semibold">Insight Flow</span>
        </div>
        <nav className="flex items-center gap-3">
          <Link to="/auth" className="text-sm text-muted-foreground hover:text-foreground">
            Sign in
          </Link>
          <Link
            to="/auth"
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Get started
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-7xl px-6 pt-16 pb-24 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-300">
          <Sparkles className="h-3 w-3" /> Real-time BI for modern teams
        </span>
        <h1 className="mx-auto mt-6 max-w-4xl text-5xl font-bold tracking-tight md:text-6xl">
          Your business pulse, <span className="text-indigo-400">in real time</span>.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
          Live KPIs, interactive charts, AI-powered insights, role-based access, alerts, and exports
          — everything you need to run an analytics-driven team.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            to="/auth"
            className="rounded-md bg-indigo-600 px-6 py-3 text-sm font-medium text-white hover:bg-indigo-500"
          >
            Launch dashboard
          </Link>
          <a
            href="#features"
            className="rounded-md border border-border px-6 py-3 text-sm font-medium hover:bg-accent"
          >
            See features
          </a>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-6 pb-24">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: BarChart3,
              t: "Live dashboards",
              d: "Real-time charts powered by Postgres + WebSockets.",
            },
            {
              icon: Brain,
              t: "AI insights",
              d: "Auto-generated summaries, anomalies and forecasts.",
            },
            {
              icon: Bell,
              t: "Smart alerts",
              d: "KPI thresholds, revenue spikes, security events.",
            },
            { icon: Users, t: "Roles & teams", d: "Super admin, analyst, manager, viewer." },
            {
              icon: ShieldCheck,
              t: "Secure by default",
              d: "Row-level security, audit logs, JWT auth.",
            },
            {
              icon: Zap,
              t: "Exports & reports",
              d: "CSV exports, shareable reports, printable views.",
            },
          ].map(({ icon: Icon, t, d }) => (
            <div key={t} className="rounded-xl border border-border bg-card/40 p-6 backdrop-blur">
              <Icon className="h-6 w-6 text-indigo-400" />
              <h3 className="mt-4 font-semibold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Insight Flow
      </footer>
    </div>
  );
}
