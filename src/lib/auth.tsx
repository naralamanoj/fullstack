import * as React from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";

type Role = "super_admin" | "admin" | "analyst" | "manager" | "user" | "viewer";

type AuthCtx = {
  session: Session | null;
  user: User | null;
  roles: Role[];
  loading: boolean;
  signOut: () => Promise<void>;
};

const Ctx = React.createContext<AuthCtx>({
  session: null,
  user: null,
  roles: [],
  loading: true,
  signOut: async () => { },
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<Session | null>(null);
  const [roles, setRoles] = React.useState<Role[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isDemo, setIsDemo] = React.useState(false);

  React.useEffect(() => {
    const demo = localStorage.getItem("demo_mode") === "true";
    setIsDemo(demo);
    if (demo) {
      setRoles(["super_admin", "admin"]);
      setLoading(false); // Immediately clear loading for Demo Mode
    }

    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (s?.user) {
        setTimeout(() => loadRoles(s.user.id), 0);
      } else if (!demo) {
        setRoles([]);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) loadRoles(data.session.user.id);
      if (!demo) setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  async function loadRoles(uid: string) {
    const { data } = await supabase.from("user_roles").select("role").eq("user_id", uid);
    setRoles((data ?? []).map((r: any) => r.role as Role));
  }

  const user = session?.user ?? (isDemo ? {
    id: "demo-user",
    email: "guest@insightflow.io",
    user_metadata: { full_name: "Demo Guest" },
    aud: "authenticated",
    role: "authenticated",
    app_metadata: {},
    created_at: new Date().toISOString()
  } as unknown as User : null);

  return (
    <Ctx.Provider
      value={{
        session,
        user,
        roles,
        loading,
        signOut: async () => {
          localStorage.removeItem("demo_mode");
          await supabase.auth.signOut();
          window.location.href = "/auth";
        },
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => React.useContext(Ctx);
