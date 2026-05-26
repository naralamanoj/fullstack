import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export const Route = createFileRoute("/analytics")({
  component: () => (
    <DashboardLayout>
      <Analytics />
    </DashboardLayout>
  ),
});

interface AnalyticsEvent {
  id: string;
  created_at: string;
  event_type: string;
  page: string;
  country: string;
  device: string;
  revenue: number;
}

function Analytics() {
  const [events, setEvents] = useState<AnalyticsEvent[]>([]);
  const [type, setType] = useState("all");
  const [country, setCountry] = useState("all");
  const [search, setSearch] = useState("");
  const [range, setRange] = useState("30");

  async function load() {
    const isDemo = localStorage.getItem("demo_mode") === "true";
    const since = new Date();
    since.setDate(since.getDate() - parseInt(range));

    let rawData: any[] = [];
    try {
      const { data } = await supabase
        .from("analytics_events")
        .select("*")
        .gte("created_at", since.toISOString())
        .order("created_at", { ascending: false })
        .limit(500);
      rawData = data ?? [];
    } catch (e) {
      console.error("Analytics fetch failed", e);
    }

    // Filter logic on the client for mock/supabase data
    if (rawData.length === 0 || isDemo) {
      rawData = Array.from({ length: 120 }, (_, i) => {
        const d = new Date();
        d.setHours(d.getHours() - i * 3);
        return {
          id: `mock-ev-${i}`,
          created_at: d.toISOString(),
          event_type: ["pageview", "signup", "purchase", "click", "session"][Math.floor(Math.random() * 5)],
          page: ["/home", "/dashboard", "/pricing", "/blog"][Math.floor(Math.random() * 4)],
          country: ["US", "UK", "DE", "IN", "BR", "JP", "FR", "CA"][Math.floor(Math.random() * 8)],
          device: ["desktop", "mobile", "tablet"][Math.floor(Math.random() * 3)],
          revenue: Math.random() < 0.2 ? Math.round(Math.random() * 100 * 100) / 100 : 0,
        } as any;
      });
    }

    let result = (rawData as AnalyticsEvent[]) ?? [];
    if (type !== "all") result = result.filter(e => e.event_type === type);
    if (country !== "all") result = result.filter(e => e.country === country);

    setEvents(result);
  }
  useEffect(() => {
    load();
  }, [type, country, range]);

  const filtered = useMemo(
    () =>
      events.filter(
        (e) =>
          !search ||
          JSON.stringify(e).toLowerCase().includes(search.toLowerCase()) ||
          e.event_type.toLowerCase().includes(search.toLowerCase()) ||
          e.country.toLowerCase().includes(search.toLowerCase()),
      ),
    [events, search],
  );

  const series = useMemo(() => {
    const map = new Map<string, number>();
    events.forEach((e) => {
      const d = e.created_at.slice(0, 10);
      map.set(d, (map.get(d) ?? 0) + 1);
    });
    return [...map.entries()].sort().map(([date, count]) => ({ date, count }));
  }, [events]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics Explorer</h1>
          <p className="text-sm text-zinc-400">
            Filter, search and drill into raw event data
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 bg-black/20 p-4 rounded-xl border border-white/5 backdrop-blur-sm">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Range</label>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Event Type</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All event types</option>
            {["pageview", "signup", "purchase", "click", "session"].map((t) => (
              <option key={t} value={t}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Country</label>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="all">All countries</option>
            {["US", "UK", "DE", "IN", "BR", "JP", "FR", "CA"].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 flex-1">
          <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Search</label>
          <input
            placeholder="Search details..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-white/5 bg-black/40 p-6 backdrop-blur-xl">
        <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-zinc-500">Events per day</h3>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={series}>
            <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
            <XAxis dataKey="date" stroke="#555" fontSize={11} axisLine={false} tickLine={false} />
            <YAxis stroke="#555" fontSize={11} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ background: "#0c0c1d", border: "1px solid #1e1e3f", borderRadius: "12px" }}
              itemStyle={{ color: "#6366f1" }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="count"
              stroke="#6366f1"
              strokeWidth={3}
              dot={{ fill: '#6366f1', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/5 bg-black/40 backdrop-blur-xl">
        <div className="max-h-[600px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-[10px] font-black uppercase tracking-widest text-zinc-500 sticky top-0 backdrop-blur-md">
              <tr>
                <th className="px-6 py-4 text-left font-bold">Time</th>
                <th className="px-6 py-4 text-left font-bold">Type</th>
                <th className="px-6 py-4 text-left font-bold">Page</th>
                <th className="px-6 py-4 text-left font-bold">Country</th>
                <th className="px-6 py-4 text-left font-bold">Device</th>
                <th className="px-6 py-4 text-right font-bold">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.slice(0, 100).map((e) => (
                <tr key={e.id} className="group transition-colors hover:bg-white/[0.02]">
                  <td className="px-6 py-4 text-zinc-400">
                    {new Date(e.created_at).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-zinc-400">
                    <span className="inline-flex rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-400 ring-1 ring-inset ring-indigo-500/20">
                      {e.event_type}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-zinc-300 font-medium">{e.page}</td>
                  <td className="px-6 py-4 text-zinc-400">{e.country}</td>
                  <td className="px-6 py-4 text-zinc-400 flex items-center gap-2">
                    <span className="capitalize">{e.device}</span>
                  </td>
                  <td className="px-6 py-4 text-right font-mono font-bold text-emerald-400">
                    ${Number(e.revenue ?? 0).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-12 text-center">
            <div className="text-zinc-500 text-sm font-medium">No results found for your filters</div>
          </div>
        )}
      </div>
    </div>
  );
}
