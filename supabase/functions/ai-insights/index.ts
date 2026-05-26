import { createClient } from "npm:@supabase/supabase-js@2.74.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { question } = await req.json().catch(() => ({ question: "Summarize trends." }));

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const sb = createClient(supabaseUrl, anon);
    const { data: kpis } = await sb.from("kpi_snapshots").select("*").order("date");

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) throw new Error("Missing LOVABLE_API_KEY");

    const prompt = `You are a senior data analyst. Based on the following 30 days of KPI data, ${question}\n\nData (JSON): ${JSON.stringify(kpis)}\n\nWrite a concise, actionable insight (max 200 words). Use bullet points for key findings.`;

    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are a precise business analytics assistant." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (r.status === 429) {
      return new Response(JSON.stringify({ insight: "Rate limit reached — try again shortly." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (r.status === 402) {
      return new Response(
        JSON.stringify({
          insight: "AI credits exhausted. Please add credits in workspace settings.",
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }
    if (!r.ok) {
      const t = await r.text();
      throw new Error(`AI gateway error: ${t}`);
    }
    const json = await r.json();
    const insight = json.choices?.[0]?.message?.content ?? "No insight produced.";

    return new Response(JSON.stringify({ insight }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e instanceof Error ? e.message : e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
