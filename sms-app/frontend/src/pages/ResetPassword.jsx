/**
 * ES Module | src/pages/ResetPassword.jsx
 * Step 2 of the password reset flow. User provides username, the 6-digit token,
 * and a new password. On success, redirects to /login after 2 seconds.
 *
 * Custom hooks used:
 * - checkStrength()        — from usePasswordStrength.jsx. Scores password strength.
 * - PasswordStrengthBar    — from usePasswordStrength.jsx. Visual strength indicator.
 *
 * Complex logic:
 * - Submit is disabled until password is "strong" (score >= 3) to enforce policy.
 * - useNavigate() redirects to /login via setTimeout after a successful reset,
 *   giving the user time to read the success message.
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { checkStrength, PasswordStrengthBar } from "../hooks/usePasswordStrength.jsx";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "", resetToken: "", newPassword: "", confirmPassword: "",
  });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const strength = checkStrength(form.newPassword);
  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setMessage("");
    if (!form.username.trim()) { setError("Username is required."); return; }
    if (!form.resetToken.trim()) { setError("Reset token is required."); return; }
    if (!form.newPassword) { setError("New password is required."); return; }
    if (!strength.strong) { setError("Password is not strong enough. Add uppercase, numbers and symbols."); return; }
    if (form.newPassword !== form.confirmPassword) { setError("Passwords do not match."); return; }
    setLoading(true);
    try {
      const { data } = await api.post("/auth/reset-password", {
        username: form.username.trim(),
        resetToken: form.resetToken.trim(),
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      });
      setMessage(data.message);
      setTimeout(() => navigate("/login", { replace: true }), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Request failed.");
    } finally { setLoading(false); }
  };

  const ic = "w-full rounded-xl border border-line bg-white px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent";

  return (
    <div className="min-h-screen bg-sidebar flex flex-col">
      <div className="px-6 pt-10 pb-6 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent text-accent-text text-2xl font-black mb-3 shadow-lg">
          🔒
        </div>
        <h1 className="text-2xl font-black text-white">Reset Password</h1>
        <p className="text-sm text-white/60 mt-1">Step 2 of 2 — Enter token &amp; new password</p>
      </div>

      <div className="flex-1 bg-surface rounded-t-3xl px-6 pt-8 pb-10">
        <form onSubmit={submit} className="w-full max-w-sm mx-auto space-y-4">

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Username</label>
            <input className={ic} placeholder="Your username" value={form.username} onChange={(e) => setField("username", e.target.value)} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Reset Token</label>
            <input
              className={ic + " text-center tracking-[0.3em] text-lg font-bold"}
              placeholder="000000"
              maxLength={6}
              value={form.resetToken}
              onChange={(e) => setField("resetToken", e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">New Password</label>
            <div className="relative">
              <input
                className={ic + " pr-16"}
                type={showPwd ? "text" : "password"}
                placeholder="Create a strong password"
                value={form.newPassword}
                onChange={(e) => setField("newPassword", e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPwd((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted px-2 py-1"
              >
                {showPwd ? "Hide" : "Show"}
              </button>
            </div>
            {/* PasswordStrengthBar — shows 4-segment color bar + label */}
            <PasswordStrengthBar password={form.newPassword} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Confirm Password</label>
            <input
              className={ic}
              type="password"
              placeholder="Repeat your password"
              value={form.confirmPassword}
              onChange={(e) => setField("confirmPassword", e.target.value)}
            />
            {form.confirmPassword && form.newPassword !== form.confirmPassword && (
              <p className="mt-1 text-xs text-red-600">Passwords do not match.</p>
            )}
            {form.confirmPassword && form.newPassword === form.confirmPassword && (
              <p className="mt-1 text-xs text-green-600">✓ Passwords match.</p>
            )}
          </div>

          {error && <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}
          {message && <div className="rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">{message}</div>}

          <button
            type="submit"
            disabled={loading || !strength.strong}
            className="w-full rounded-xl bg-accent text-accent-text py-4 text-base font-bold shadow-md active:scale-95 transition disabled:opacity-50"
          >
            {loading ? "Resetting…" : "Reset Password"}
          </button>

          <div className="flex justify-between text-sm pt-1">
            <Link to="/forgot-password" className="text-muted underline underline-offset-2">← Get new token</Link>
            <Link to="/login" className="text-muted underline underline-offset-2">Back to login</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
