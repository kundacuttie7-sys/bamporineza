/**
 * ES Module | src/pages/ForgotPassword.jsx
 * Step 1 of the password reset flow. Sends the username to the API,
 * receives a 6-digit token in the response, and displays it for the user to copy.
 *
 * No custom hooks used (uses useState only).
 *
 * Complex logic:
 * - copyToken(): uses navigator.clipboard.writeText to copy the token,
 *   then briefly shows "Copied!" feedback for 2 seconds using a setTimeout.
 * - Token is shown directly in the browser (not emailed) — user must copy it
 *   before navigating to the reset page.
 */

import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";

export default function ForgotPassword() {
  const [username, setUsername] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setToken("");
    if (!username.trim()) { setError("Username is required."); return; }
    setLoading(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { username: username.trim() });
      setToken(data.resetToken);
    } catch (err) {
      setError(err.response?.data?.message || "Request failed.");
    } finally { setLoading(false); }
  };

  // Copy token to clipboard and show brief confirmation
  const copyToken = () => {
    navigator.clipboard.writeText(token).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="min-h-screen bg-sidebar flex flex-col">
      <div className="px-6 pt-10 pb-6 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent text-accent-text text-2xl font-black mb-3 shadow-lg">
          🔑
        </div>
        <h1 className="text-2xl font-black text-white">Forgot Password</h1>
        <p className="text-sm text-white/60 mt-1">Step 1 of 2 — Get your reset token</p>
      </div>

      <div className="flex-1 bg-surface rounded-t-3xl px-6 pt-8 pb-10">
        <div className="w-full max-w-sm mx-auto space-y-5">

          {!token ? (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">
                  Username
                </label>
                <input
                  className="w-full rounded-xl border border-line bg-white px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-accent text-accent-text py-4 text-base font-bold shadow-md active:scale-95 transition disabled:opacity-60"
              >
                {loading ? "Generating token…" : "Get Reset Token"}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Token display box */}
              <div className="rounded-2xl bg-white border-2 border-accent p-6 text-center shadow-sm">
                <p className="text-xs font-semibold text-muted uppercase tracking-widest mb-3">
                  Your Reset Token (valid 15 min)
                </p>
                <p className="text-5xl font-black tracking-[0.25em] text-ink select-all">
                  {token}
                </p>
              </div>

              <button
                type="button"
                onClick={copyToken}
                className={`w-full rounded-xl py-4 text-base font-bold active:scale-95 transition ${
                  copied ? "bg-green-500 text-white" : "bg-accent text-accent-text"
                }`}
              >
                {copied ? "✓ Copied to clipboard!" : "Copy Token"}
              </button>

              <div className="rounded-xl bg-yellow-50 border border-yellow-200 px-4 py-3 text-sm text-yellow-800">
                ⚠️ Copy this token now — it will <strong>not</strong> be shown again and expires in <strong>15 minutes</strong>.
              </div>

              <Link
                to="/reset-password"
                className="block w-full text-center rounded-xl bg-ink text-white py-4 text-base font-bold active:scale-95 transition"
              >
                Continue to Reset Password →
              </Link>
            </div>
          )}

          <Link to="/login" className="block text-center text-sm font-medium text-muted underline underline-offset-2">
            ← Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
