/**
 * ES Module | src/pages/LoginPage.jsx
 * Login form page. Redirects to / if the user is already authenticated.
 *
 * Custom hooks used:
 * - useAuth() — provides: { login, isAuthenticated, loading }
 *
 * Tailwind responsive breakpoints used:
 * - md:flex md:items-center md:justify-center — centers the card on medium+ screens
 * - md:bg-card md:rounded-xl md:shadow-sm md:p-8 md:border md:border-line — card styling on md+
 */

import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { login, isAuthenticated, loading } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.username.trim() || !form.password) {
      setError("Username and password are required."); return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/login", { username: form.username, password: form.password });
      login(data.user, data.token);
    } catch (err) {
      setError(err.response?.data?.message || "Request failed.");
    } finally { setSubmitting(false); }
  };

  return (
    <div className="min-h-screen bg-sidebar flex flex-col">
      <div className="px-6 pt-12 pb-8 text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg bg-accent text-accent-text text-xl font-bold mb-4">
          S
        </div>
        <h1 className="text-2xl font-semibold text-white tracking-tight">DAB Enterprise LTD</h1>
        <p className="text-sm text-white/50 mt-1">Store Management System</p>
      </div>

      <div className="flex-1 bg-surface rounded-t-2xl px-5 pt-8 pb-10 md:flex md:items-center md:justify-center md:rounded-none">
        <form
          onSubmit={submit}
          className="w-full max-w-sm mx-auto md:bg-card md:rounded-xl md:shadow-sm md:p-8 md:border md:border-line"
        >
          <h2 className="text-xl font-semibold text-ink mb-1">Sign in</h2>
          <p className="text-sm text-muted mb-6">Enter your credentials to continue</p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Username</label>
              <input
                className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                placeholder="Your username"
                autoComplete="username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">Password</label>
              <div className="relative">
                <input
                  className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink pr-16 focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                  type={showPwd ? "text" : "password"}
                  placeholder="Your password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted hover:text-ink"
                >
                  {showPwd ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          </div>

          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 w-full rounded-lg bg-accent text-accent-text py-2.5 text-sm font-semibold hover:opacity-90 transition disabled:opacity-60"
          >
            {submitting ? "Signing in…" : "Sign In"}
          </button>

          <Link to="/forgot-password" className="mt-3 block text-center text-sm text-muted hover:text-ink">
            Forgot your password?
          </Link>

          <p className="mt-5 text-center text-xs text-muted border-t border-line pt-4">
            Contact your administrator to get an account.
          </p>
        </form>
      </div>
    </div>
  );
}
