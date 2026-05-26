import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DashboardLayout, toast } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Brain, Loader2, Sparkles } from "lucide-react";

export const Route = createFileRoute("/insights")({
  component: () => (
    <DashboardLayout>
      <Insights />
    </DashboardLayout>
  ),
});

function Insights() {
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<string>("");
  const [question, setQuestion] = useState("Summarize trends and surface anomalies.");

  async function run() {
    setBusy(true);
    setOut("");
    try {
      const { data, error } = await supabase.functions.invoke("ai-insights", {
        body: { question },
      });
      if (error) throw error;
      setOut(data.insight ?? "No insight returned");
    } catch (e: any) {
      toast.error(e.message ?? "AI request failed");
    } finally {
      setBusy(false);
    }
  }

  const prompts = [
    "Summarize trends and surface anomalies.",
    "Forecast next week's revenue based on the trend.",
    "Which countries and devices drive the most engagement?",
    "What KPIs should we worry about right now?",
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Brain className="h-6 w-6 text-indigo-400" /> AI Insights
        </h1>
        <p className="text-sm text-muted-foreground">
          Auto-generated narratives from your live analytics
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <label className="mb-2 block text-sm text-muted-foreground">Ask your data</label>
        <div className="flex gap-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <button
            onClick={run}
            disabled={busy}
            className="flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Generate
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {prompts.map((p) => (
            <button
              key={p}
              onClick={() => setQuestion(p)}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:bg-accent"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-3 flex items-center gap-2 font-semibold">
          <Sparkles className="h-4 w-4 text-indigo-400" /> Generated insight
        </h3>
        {busy && <div className="text-sm text-muted-foreground">Analyzing 30 days of KPIs…</div>}
        {!busy && !out && (
          <div className="text-sm text-muted-foreground">
            Click Generate to produce an AI summary.
          </div>
        )}
        {out && <div className="whitespace-pre-wrap text-sm leading-relaxed">{out}</div>}
      </div>
    </div>
  );
}
