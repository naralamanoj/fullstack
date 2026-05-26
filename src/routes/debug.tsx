import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/debug")({
  component: Debug,
});

function Debug() {
  const [connectionStatus, setConnectionStatus] = useState("Testing...");
  const [envVars, setEnvVars] = useState<any>({});

  useEffect(() => {
    // Check environment variables
    setEnvVars({
      VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL,
      VITE_SUPABASE_PUBLISHABLE_KEY: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
        ? "Present"
        : "Missing",
    });

    // Test Supabase connection
    testConnection();
  }, []);

  const testConnection = async () => {
    try {
      const { data, error } = await supabase.from("profiles").select("count").limit(1);
      if (error) {
        setConnectionStatus(`Error: ${error.message}`);
      } else {
        setConnectionStatus("✅ Connected to Supabase successfully!");
      }
    } catch (err: any) {
      setConnectionStatus(`Connection failed: ${err.message}`);
    }
  };

  const testAuth = async () => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: "test@example.com",
        password: "testpassword123",
      });

      if (error) {
        alert(`Auth test error: ${error.message}`);
      } else {
        alert("Auth test successful! Check console for details.");
        console.log("Auth test data:", data);
      }
    } catch (err: any) {
      alert(`Auth test failed: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold">Debug Information</h1>

        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">Environment Variables</h2>
          <pre className="bg-muted p-4 rounded text-sm overflow-auto">
            {JSON.stringify(envVars, null, 2)}
          </pre>
        </div>

        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">Supabase Connection</h2>
          <p className="text-lg">{connectionStatus}</p>
          <button
            onClick={testConnection}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Test Connection Again
          </button>
        </div>

        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">Authentication Test</h2>
          <button
            onClick={testAuth}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Test Auth (Sign Up)
          </button>
          <p className="text-sm text-muted-foreground mt-2">
            This will attempt to sign up with a test email. Check console for results.
          </p>
        </div>

        <div className="bg-card p-6 rounded-lg border">
          <h2 className="text-xl font-semibold mb-4">Navigation</h2>
          <div className="space-x-4">
            <a href="/" className="text-blue-400 hover:underline">
              Home
            </a>
            <a href="/auth" className="text-blue-400 hover:underline">
              Auth Page
            </a>
            <a href="/test-auth" className="text-blue-400 hover:underline">
              Test Auth
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
