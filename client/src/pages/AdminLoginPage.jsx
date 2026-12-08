import React, { useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { AlertCircle, ArrowLeft, Lock } from "lucide-react";
import { useAuth } from "../hooks/useAuth.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";
import BrandLogo from "../components/BrandLogo.jsx";

export default function AdminLoginPage() {
  const { admin, checking, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  usePageMeta("Admin Sign In | EROLITECHNOLOGIES", "Protected administration login for EROLITECHNOLOGIES.");

  if (!checking && admin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Sign in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <BrandLogo />
        <h1 style={{ fontSize: 24, marginTop: 22 }}>Administrator Sign In</h1>
        <p style={{ fontSize: 13, color: "var(--ink-500)", marginTop: 6, marginBottom: 22 }}>
          Sign in with your administrator credentials to manage enquiries, quotations, services, products, and portfolio content.
        </p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 16 }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="field-group">
            <label htmlFor="admin-email">Administrator Email</label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
            />
          </div>

          <div className="field-group">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter administrator password"
            />
          </div>

          <button type="submit" className="button button-primary" style={{ width: "100%" }} disabled={submitting}>
            <Lock size={16} /> {submitting ? "Signing in..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: "center" }}>
          <Link to="/" className="text-link" style={{ justifyContent: "center" }}>
            <ArrowLeft size={15} /> Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
