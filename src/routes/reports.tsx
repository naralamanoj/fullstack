import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardLayout, logActivity, toast } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Download, FileText, Printer } from "lucide-react";

export const Route = createFileRoute("/reports")({
  component: () => (
    <DashboardLayout>
      <Reports />
    </DashboardLayout>
  ),
});

function downloadCsv(name: string, rows: any[]) {
  if (!rows.length) return toast.error("No data to export");
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => JSON.stringify(r[h] ?? "")).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function Reports() {
  const [kpis, setKpis] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const k = await supabase.from("kpi_snapshots").select("*").order("date");
      setKpis(k.data ?? []);
      const e = await supabase
        .from("analytics_events")
        .select("*")
        .limit(500)
        .order("created_at", { ascending: false });
      setEvents(e.data ?? []);
    })();
  }, []);

  const reports = [
    { name: "Revenue & KPIs (30d)", rows: kpis, file: "kpi-report" },
    { name: "Latest Events (500)", rows: events, file: "events-report" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports</h1>
        <p className="text-sm text-muted-foreground">
          Generate, export and share analytics reports
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {reports.map((r) => (
          <div key={r.file} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-600/20 text-indigo-300">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold">{r.name}</h3>
                <p className="text-xs text-muted-foreground">{r.rows.length} rows</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={async () => {
                  downloadCsv(r.file, r.rows);
                  toast.success("CSV downloaded");
                  await logActivity("report.export", { file: r.file, format: "csv" });
                }}
                className="flex items-center gap-2 rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500"
              >
                <Download className="h-4 w-4" /> Export CSV
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-accent"
              >
                <Printer className="h-4 w-4" /> Print
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="border-b border-border p-4 font-semibold">KPI snapshot preview</div>
        <table className="w-full text-sm">
          <thead className="bg-accent/30 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-right">Revenue</th>
              <th className="px-4 py-3 text-right">Active Users</th>
              <th className="px-4 py-3 text-right">Sessions</th>
              <th className="px-4 py-3 text-right">Conv %</th>
              <th className="px-4 py-3 text-right">Bounce %</th>
            </tr>
          </thead>
          <tbody>
            {kpis
              .slice(-14)
              .reverse()
              .map((k) => (
                <tr key={k.id} className="border-t border-border/40">
                  <td className="px-4 py-2">{k.date}</td>
                  <td className="px-4 py-2 text-right">${Number(k.revenue).toLocaleString()}</td>
                  <td className="px-4 py-2 text-right">{k.active_users}</td>
                  <td className="px-4 py-2 text-right">{k.sessions}</td>
                  <td className="px-4 py-2 text-right">{k.conversion_rate}</td>
                  <td className="px-4 py-2 text-right">{k.bounce_rate}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
