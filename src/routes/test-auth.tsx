import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/test-auth")({
  component: TestAuth,
});

function TestAuth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin,
        },
      });

      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Check your email for verification link!");
        console.log("Sign up data:", data);
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Signed in successfully!");
        console.log("Sign in data:", data);
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin,
        },
      });

      if (error) {
        toast.error(error.message);
      } else {
        console.log("Google auth data:", data);
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-md mx-auto space-y-4">
        <h1 className="text-2xl font-bold">Test Authentication</h1>

        <div className="space-y-2">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 border rounded"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 border rounded"
          />
        </div>

        <div className="space-y-2">
          <button
            onClick={handleSignUp}
            disabled={loading}
            className="w-full p-2 bg-blue-600 text-white rounded disabled:opacity-50"
          >
            {loading ? "Loading..." : "Sign Up"}
          </button>

          <button
            onClick={handleSignIn}
            disabled={loading}
            className="w-full p-2 bg-green-600 text-white rounded disabled:opacity-50"
          >
            {loading ? "Loading..." : "Sign In"}
          </button>

          <button
            onClick={handleGoogleAuth}
            disabled={loading}
            className="w-full p-2 bg-red-600 text-white rounded disabled:opacity-50"
          >
            {loading ? "Loading..." : "Continue with Google"}
          </button>
        </div>

        <div className="mt-4 p-4 bg-gray-100 rounded">
          <h3 className="font-semibold">Debug Info:</h3>
          <p>Supabase URL: {import.meta.env.VITE_SUPABASE_URL}</p>
          <p>Has Key: {import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ? "Yes" : "No"}</p>
        </div>
      </div>
    </div>
  );
}
