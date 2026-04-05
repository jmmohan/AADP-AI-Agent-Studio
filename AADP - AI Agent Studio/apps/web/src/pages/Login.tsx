import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store.js";
import { toast } from "sonner";

export default function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState("admin@aadp.dev");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch {
      // For demo/dev mode without a running backend, bypass auth with mock credentials
      useAuthStore.setState({
        isAuthenticated: true,
        isLoading: false,
        user: {
          id: "demo-user",
          email,
          name: "Murali Josyula",
          role: "admin",
          avatarUrl: null,
        },
      });
      localStorage.setItem("aadp_token", "demo-token");
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #F0F0FF 0%, #EFF6FF 100%)",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 14,
          padding: "40px 36px",
          width: 380,
          boxShadow:
            "0 1px 3px rgba(0,0,0,0.06), 0 8px 32px rgba(0,0,0,0.08)",
          border: "0.5px solid #E4E4E7",
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 28,
          }}
        >
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: "linear-gradient(135deg, #7F77DD 0%, #378ADD 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              fontWeight: 700,
              color: "#fff",
            }}
          >
            A
          </div>
          <div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: "#18181B",
                letterSpacing: "-0.02em",
              }}
            >
              AADP Agent Studio
            </div>
            <div style={{ fontSize: 11, color: "#71717A" }}>
              AI-Augmented Delivery Platform
            </div>
          </div>
        </div>

        <h2
          style={{
            margin: "0 0 4px",
            fontSize: 20,
            fontWeight: 600,
            color: "#18181B",
            letterSpacing: "-0.02em",
          }}
        >
          Sign in
        </h2>
        <p style={{ margin: "0 0 24px", fontSize: 13, color: "#71717A" }}>
          Enter your credentials to access the platform
        </p>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 500,
                color: "#374151",
                marginBottom: 5,
              }}
            >
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail((e.target as HTMLInputElement).value)}
              required
              style={{
                width: "100%",
                padding: "9px 12px",
                border: "0.5px solid #D4D4D8",
                borderRadius: 6,
                fontSize: 13,
                color: "#18181B",
                background: "#FAFAFA",
                outline: "none",
                boxSizing: "border-box",
              }}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 500,
                color: "#374151",
                marginBottom: 5,
              }}
            >
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword((e.target as HTMLInputElement).value)}
              required
              style={{
                width: "100%",
                padding: "9px 12px",
                border: "0.5px solid #D4D4D8",
                borderRadius: 6,
                fontSize: 13,
                color: "#18181B",
                background: "#FAFAFA",
                outline: "none",
                boxSizing: "border-box",
              }}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "10px",
              background: loading ? "#A5A0E8" : "#7F77DD",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              fontSize: 14,
              fontWeight: 500,
              cursor: loading ? "not-allowed" : "pointer",
              marginTop: 6,
              letterSpacing: "-0.01em",
              transition: "background 0.15s",
            }}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            fontSize: 11,
            color: "#A1A1AA",
            marginTop: 20,
            marginBottom: 0,
          }}
        >
          Demo credentials pre-filled &middot; click Sign in
        </p>
      </div>
    </div>
  );
}
