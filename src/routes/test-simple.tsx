import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/test-simple")({
  component: TestSimple,
});

function TestSimple() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");

  const handleModeSwitch = () => {
    const newMode = mode === "signin" ? "signup" : "signin";
    setMode(newMode);
    setMessage(`Switched to ${newMode} mode`);
    alert(`Switched to ${newMode} mode`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("Submitting...");

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
          },
        });

        if (error) {
          setMessage(`Error: ${error.message}`);
        } else {
          setMessage(`Success! User created: ${data.user?.email}`);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          setMessage(`Error: ${error.message}`);
        } else {
          setMessage(`Success! Signed in: ${data.user?.email}`);
        }
      }
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#1a1a2e",
        color: "white",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: "400px",
          margin: "0 auto",
          backgroundColor: "#16213e",
          padding: "30px",
          borderRadius: "10px",
          border: "1px solid #333",
        }}
      >
        <h1 style={{ textAlign: "center", marginBottom: "20px" }}>
          {mode === "signin" ? "Sign In" : "Create Account"}
        </h1>

        <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
          {mode === "signup" && (
            <div style={{ marginBottom: "15px" }}>
              <input
                type="text"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px",
                  backgroundColor: "#0f3460",
                  border: "1px solid #555",
                  borderRadius: "5px",
                  color: "white",
                  fontSize: "14px",
                }}
              />
            </div>
          )}

          <div style={{ marginBottom: "15px" }}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "10px",
                backgroundColor: "#0f3460",
                border: "1px solid #555",
                borderRadius: "5px",
                color: "white",
                fontSize: "14px",
              }}
            />
          </div>

          <div style={{ marginBottom: "15px" }}>
            <input
              type="password"
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "10px",
                backgroundColor: "#0f3460",
                border: "1px solid #555",
                borderRadius: "5px",
                color: "white",
                fontSize: "14px",
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "12px",
              backgroundColor: "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "5px",
              fontSize: "16px",
              cursor: "pointer",
            }}
          >
            {mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <p style={{ margin: "0 0 10px 0", fontSize: "14px", color: "#ccc" }}>
            {mode === "signin" ? "No account?" : "Already have an account?"}
          </p>
          <button
            type="button"
            onClick={handleModeSwitch}
            style={{
              backgroundColor: "transparent",
              color: "#6366f1",
              border: "none",
              textDecoration: "underline",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            {mode === "signin" ? "Create one" : "Sign in"}
          </button>
        </div>

        {message && (
          <div
            style={{
              padding: "10px",
              backgroundColor: message.includes("Error") ? "#dc2626" : "#16a34a",
              borderRadius: "5px",
              marginBottom: "10px",
              fontSize: "14px",
            }}
          >
            {message}
          </div>
        )}

        <div style={{ fontSize: "12px", color: "#888", textAlign: "center" }}>
          <p>Debug Info:</p>
          <p>Mode: {mode}</p>
          <p>Email: {email}</p>
          <p>Full Name: {fullName}</p>
        </div>
      </div>
    </div>
  );
}
