import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Loader2, Lock, Mail, ChevronLeft, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Identity verified. Welcome back.");
        navigate({ to: "/dashboard" });
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        toast.success("Account created! Please check your email to verify.");
      }
    } catch (error: any) {
      const msg = mode === "login"
        ? (error.message || "Invalid credentials. Have you confirmed your email?")
        : (error.message || "Registration failed. Try again later.");
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDemoMode() {
    setIsDemoLoading(true);
    toast.info("Initializing secure guest session...");

    // Set the demo mode flag so the app knows to allow guest access
    localStorage.setItem("demo_mode", "true");

    setTimeout(() => {
      setIsDemoLoading(false);
      toast.success("Success! Accessing dashboard in Guest mode.");
      // Force a page reload to ensure AuthProvider picks up the new localStorage flag
      window.location.href = "/dashboard";
    }, 1200);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#050510] p-4 selection:bg-indigo-500/30 overflow-hidden relative font-sans">
      {/* Optimized Background - Lower blur and static positioning */}
      <div className="absolute inset-0 z-0 opacity-50">
        <div className="absolute top-0 left-0 h-[50%] w-[50%] rounded-full bg-indigo-600/5 blur-[80px]" />
        <div className="absolute bottom-0 right-0 h-[50%] w-[50%] rounded-full bg-blue-600/5 blur-[80px]" />
      </div>

      <div className="relative z-10 w-full max-w-[420px] space-y-6 animate-in fade-in duration-300">
        <div className="flex justify-between items-center px-2">
          <Link to="/" className="group flex items-center gap-2 text-xs font-black uppercase tracking-widest text-zinc-500 hover:text-white transition-all">
            <ChevronLeft className="h-4 w-4 text-indigo-500" />
            Home
          </Link>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-white/5">
            <ShieldCheck className="h-3 w-3 text-indigo-400" />
            <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Secure</span>
          </div>
        </div>

        <Card className="border-white/5 bg-[#0c0c1b]/80 backdrop-blur-md shadow-2xl ring-1 ring-white/5 overflow-hidden rounded-3xl">
          <div className="h-1 w-full bg-indigo-600" />

          <CardHeader className="space-y-2 text-center pt-8">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 shadow-lg shadow-indigo-600/20">
              <Activity className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-black tracking-tight text-white uppercase italic">
              Insight Flow
            </CardTitle>
            <CardDescription className="text-zinc-500 text-xs font-extrabold uppercase tracking-widest">
              Alpha v2.4
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 pb-8">
            <Button
              onClick={handleDemoMode}
              disabled={isLoading || isDemoLoading}
              className="w-full h-14 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 text-indigo-400 font-black uppercase tracking-widest text-[10px] rounded-2xl transition-all flex items-center justify-center gap-3"
            >
              {isDemoLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Try Demo Dashboard
                </>
              )}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/5" />
              </div>
              <div className="relative flex justify-center text-[9px] uppercase font-black tracking-[0.4em]">
                <span className="bg-[#0c0c1b] px-4 text-zinc-700">Database Entry</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="email"
                  placeholder="EMAIL ADDRESS"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-white/5 border-white/5 h-13 text-white placeholder:text-zinc-700 focus:border-indigo-500/50 transition-all rounded-2xl text-sm px-6"
                />
              </div>

              <div className="space-y-2">
                <Input
                  type="password"
                  placeholder="PASSWORD"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-white/5 border-white/5 h-13 text-white placeholder:text-zinc-700 focus:border-indigo-500/50 transition-all rounded-2xl text-sm px-6"
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading || isDemoLoading}
                className="w-full h-14 bg-indigo-600 hover:bg-indigo-500 text-white font-black uppercase tracking-widest text-xs rounded-2xl transition-all active:scale-95"
              >
                {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : (mode === "login" ? "Verify Identity" : "Create Account")}
              </Button>
            </form>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setMode(mode === "login" ? "signup" : "login")}
                className="text-[10px] font-black uppercase tracking-widest text-zinc-600 hover:text-indigo-400 transition-colors"
              >
                {mode === "login" ? "Need a clearince? Sign Up" : "Existing Identity? Sign In"}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
