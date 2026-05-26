import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";

export const Route = createFileRoute("/simple-dashboard")({
  component: SimpleDashboard,
});

function SimpleDashboard() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      console.log("No user found, redirecting to auth");
      navigate({ to: "/auth" });
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Loading...</h1>
          <p className="text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Not Authenticated</h1>
          <p className="text-muted-foreground">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-card border border-border rounded-lg p-6">
          <h1 className="text-3xl font-bold mb-6">🎉 Authentication Successful!</h1>

          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-semibold mb-2">User Information:</h2>
              <div className="bg-muted p-4 rounded">
                <p>
                  <strong>Email:</strong> {user.email}
                </p>
                <p>
                  <strong>ID:</strong> {user.id}
                </p>
                <p>
                  <strong>Created:</strong> {new Date(user.created_at).toLocaleString()}
                </p>
                <p>
                  <strong>Email Confirmed:</strong> {user.email_confirmed_at ? "Yes" : "No"}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => navigate({ to: "/dashboard" })}
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                Go to Full Dashboard
              </button>

              <button
                onClick={async () => {
                  await signOut();
                  navigate({ to: "/" });
                }}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Sign Out
              </button>
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-2">Debug Info:</h3>
              <pre className="bg-muted p-4 rounded text-sm overflow-auto">
                {JSON.stringify(user, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
