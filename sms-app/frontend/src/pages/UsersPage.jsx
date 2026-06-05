/**
 * ES Module | src/pages/UsersPage.jsx
 * Admin-only user management: create new accounts, change roles, and delete users.
 *
 * Custom hooks used:
 * - useAuth()           — provides: { user: currentUser }. Used to mark and protect the logged-in user's row.
 * - checkStrength()     — from usePasswordStrength.jsx. Scores password strength on the create form.
 * - PasswordStrengthBar — from usePasswordStrength.jsx. Visual 4-segment strength indicator.
 *
 * Tailwind responsive breakpoints used:
 * - md:hidden           — show mobile user cards only below md
 * - hidden md:block     — show desktop table only on md+
 * - grid-cols-1 md:grid-cols-3 — single column on mobile, three on md+
 *
 * Complex logic:
 * - submit(): disabled until password is "strong" (score >= 3) via both the button's
 *   disabled prop and a manual strength check before the API call.
 * - changeRole(): calls PUT /users/:id/role inline via a select onChange — no separate save button.
 * - Self-protection: rows where u.UserID === currentUser.id hide the role selector and delete button.
 */

import { useEffect, useState } from "react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { checkStrength, PasswordStrengthBar } from "../hooks/usePasswordStrength.jsx";

const empty = { username: "", password: "", role: "manager" };

export default function UsersPage() {
  const [form, setForm] = useState(empty);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const { user: currentUser } = useAuth();

  const strength = checkStrength(form.password);

  const load = async () => {
    try {
      const { data } = await api.get("/users");
      setUsers(data);
    } catch { setError("Failed to load users."); }
  };

  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setMessage("");
    if (!form.username.trim() || !form.password) {
      setError("Username and password are required."); return;
    }
    if (!strength.strong) {
      setError("Password is not strong enough. Add uppercase, numbers and symbols."); return;
    }
    setLoading(true);
    try {
      await api.post("/auth/register", form);
      setMessage(`User "${form.username}" created successfully.`);
      setForm(empty); setFormOpen(false); load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create user.");
    } finally { setLoading(false); }
  };

  // Inline role change — triggered directly by select onChange
  const changeRole = async (id, newRole) => {
    setError(""); setMessage("");
    try {
      await api.put(`/users/${id}/role`, { role: newRole });
      setMessage("Role updated successfully.");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update role.");
    }
  };

  const remove = async (id, username) => {
    if (!window.confirm(`Delete user "${username}"? This cannot be undone.`)) return;
    setError(""); setMessage("");
    try {
      await api.delete(`/users/${id}`);
      setMessage(`User "${username}" deleted.`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user.");
    }
  };

  const ic = "w-full rounded-xl border border-line bg-white px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent";

  return (
    <div className="space-y-5">

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-ink">User Management</h2>
          <p className="text-muted text-xs mt-0.5">Admin only — create &amp; manage accounts</p>
        </div>
        <button
          type="button"
          onClick={() => { setFormOpen((v) => !v); setForm(empty); }}
          className="rounded-xl bg-accent text-accent-text px-4 py-2.5 text-sm font-bold shadow active:scale-95 transition"
        >
          {formOpen ? "✕ Close" : "+ New User"}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={submit} className="bg-card rounded-2xl border border-line p-5 space-y-4">
          <h3 className="font-semibold text-ink text-sm">Create New User</h3>

          {/* grid-cols-1 on mobile, 3 columns on md+ */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Username *</label>
              <input className={ic} placeholder="Enter username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Password *</label>
              <div className="relative">
                <input
                  type={showPwd ? "text" : "password"}
                  className={ic + " pr-14"}
                  placeholder="Strong password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted px-2 py-1"
                >
                  {showPwd ? "Hide" : "Show"}
                </button>
              </div>
              {/* PasswordStrengthBar — 4-segment visual strength indicator */}
              <PasswordStrengthBar password={form.password} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Role *</label>
              <select className={ic} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          {message && <p className="text-sm text-green-600">{message}</p>}

          <button
            type="submit"
            disabled={loading || !strength.strong}
            className="w-full rounded-xl bg-accent text-accent-text py-3.5 text-sm font-bold disabled:opacity-50 active:scale-95 transition"
          >
            {loading ? "Creating…" : "Create User"}
          </button>
        </form>
      )}

      {!formOpen && message && <p className="text-sm text-green-600">{message}</p>}
      {!formOpen && error && <p className="text-sm text-red-600">{error}</p>}

      <p className="text-xs text-muted font-medium">{users.length} user(s)</p>

      {/* Mobile user cards — hidden on md+ */}
      <div className="md:hidden space-y-3">
        {users.length === 0 ? (
          <div className="bg-card rounded-2xl border border-line p-8 text-center text-muted text-sm">No users found.</div>
        ) : users.map((u) => (
          <div key={u.UserID} className="bg-card rounded-2xl border border-line p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent text-accent-text flex items-center justify-center text-sm font-black">
                  {u.User_Name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-ink text-sm">
                    {u.User_Name}
                    {u.UserID === currentUser?.id && <span className="ml-1 text-xs text-muted">(You)</span>}
                  </p>
                  <span className={`text-xs font-bold ${u.Role === "admin" ? "text-accent" : "text-muted"}`}>
                    {u.Role?.toUpperCase()}
                  </span>
                </div>
              </div>
              <span className="text-xs text-muted bg-surface border border-line rounded-lg px-2 py-1">#{u.UserID}</span>
            </div>

            {u.UserID !== currentUser?.id && (
              <div className="flex gap-2">
                <select
                  value={u.Role}
                  onChange={(e) => changeRole(u.UserID, e.target.value)}
                  className="flex-1 rounded-xl border border-line bg-white px-3 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
                <button
                  type="button"
                  onClick={() => remove(u.UserID, u.User_Name)}
                  className="rounded-xl border border-red-300 text-red-600 px-4 py-2.5 text-xs font-bold"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop table — hidden below md */}
      <div className="hidden md:block bg-card rounded-2xl border border-line overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              {["#", "Username", "Role", "Change Role", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted">No users found.</td></tr>
            ) : users.map((u) => (
              <tr key={u.UserID} className="border-t border-line hover:bg-surface/50 transition">
                <td className="px-4 py-3 text-muted">{u.UserID}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-accent text-accent-text flex items-center justify-center text-xs font-black">
                      {u.User_Name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium">
                      {u.User_Name}
                      {u.UserID === currentUser?.id && <span className="ml-1 text-xs text-muted">(You)</span>}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-block text-xs font-bold px-2.5 py-1 rounded-full ${
                    u.Role === "admin" ? "bg-accent text-accent-text" : "bg-surface text-ink border border-line"
                  }`}>
                    {u.Role?.toUpperCase()}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {u.UserID !== currentUser?.id ? (
                    <select
                      value={u.Role}
                      onChange={(e) => changeRole(u.UserID, e.target.value)}
                      className="rounded-lg border border-line px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : <span className="text-xs text-muted">—</span>}
                </td>
                <td className="px-4 py-3">
                  {u.UserID !== currentUser?.id ? (
                    <button
                      type="button"
                      onClick={() => remove(u.UserID, u.User_Name)}
                      className="rounded-lg bg-red-50 text-red-600 px-3 py-1.5 text-xs font-bold hover:bg-red-100"
                    >
                      Delete
                    </button>
                  ) : <span className="text-xs text-muted">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
