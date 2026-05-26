import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { DashboardLayout, toast } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Plus, Users } from "lucide-react";

export const Route = createFileRoute("/team")({
  component: () => (
    <DashboardLayout>
      <TeamPage />
    </DashboardLayout>
  ),
});

function TeamPage() {
  const { user } = useAuth();
  const [teams, setTeams] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");

  async function load() {
    const { data } = await supabase
      .from("teams")
      .select("*")
      .order("created_at", { ascending: false });
    setTeams(data ?? []);
  }
  useEffect(() => {
    load();
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!name.trim()) return toast.error("Team name required");
    const { error } = await supabase
      .from("teams")
      .insert({ name, description: desc, created_by: user.id });
    if (error) return toast.error(error.message);
    setName("");
    setDesc("");
    toast.success("Team created");
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Teams</h1>
        <p className="text-sm text-muted-foreground">Manage teams and collaboration spaces</p>
      </div>

      <form onSubmit={create} className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-3 font-semibold">Create a new team</h3>
        <div className="grid gap-3 md:grid-cols-[1fr_2fr_auto]">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Team name"
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <input
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Short description"
            className="rounded-md border border-input bg-background px-3 py-2 text-sm"
          />
          <button className="flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">
            <Plus className="h-4 w-4" /> Create
          </button>
        </div>
      </form>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {teams.map((t) => (
          <div key={t.id} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-600/20 text-indigo-300">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold">{t.name}</h3>
                <p className="text-xs text-muted-foreground">
                  {new Date(t.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            {t.description && <p className="mt-3 text-sm text-muted-foreground">{t.description}</p>}
          </div>
        ))}
        {teams.length === 0 && (
          <div className="col-span-full rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
            No teams yet — create your first above
          </div>
        )}
      </div>
    </div>
  );
}
