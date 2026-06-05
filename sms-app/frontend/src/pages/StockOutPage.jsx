/**
 * ES Module | src/pages/StockOutPage.jsx
 * Manage StockOut records — list, add, edit, delete, and search.
 *
 * Custom hooks used:
 * - useAuth() — provides: { isAdmin }. Used to conditionally show the Delete button.
 *
 * Tailwind responsive breakpoints used:
 * - md:hidden          — show mobile card list only below md
 * - hidden md:block    — show desktop table only on md+
 * - grid-cols-1 md:grid-cols-2 — single column on mobile, two on md+
 * - md:col-span-2      — StockIn item select spans full width on md+
 *
 * Complex logic:
 * - loadStockIns(): fetches all StockIn records to populate the item dropdown.
 *   Called once on mount alongside load().
 * - submit(): branches between PUT (edit) and POST (create) based on editId state.
 */

import { useEffect, useState } from "react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const empty = { quantityOut: "", stockOutDate: "", stockInID: "" };

export default function StockOutPage() {
  const [form, setForm] = useState(empty);
  const [rows, setRows] = useState([]);
  const [stockIns, setStockIns] = useState([]);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const { isAdmin } = useAuth();

  const loadStockIns = async () => {
    try {
      const { data } = await api.get("/stockin");
      setStockIns(data);
    } catch { /* silent — dropdown just stays empty */ }
  };

  const load = async (q = "") => {
    try {
      const { data } = await api.get("/stockout", { params: q ? { search: q } : {} });
      setRows(data);
    } catch { setError("Failed to load records."); }
  };

  useEffect(() => { load(); loadStockIns(); }, []);

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setMessage("");
    if (!form.quantityOut || !form.stockOutDate || !form.stockInID) {
      setError("All fields are required."); return;
    }
    setLoading(true);
    try {
      if (editId) {
        await api.put(`/stockout/${editId}`, form);
        setMessage("Record updated successfully.");
      } else {
        await api.post("/stockout", form);
        setMessage("Stock Out record added successfully.");
      }
      setForm(empty); setEditId(null); setFormOpen(false); load(search);
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed.");
    } finally { setLoading(false); }
  };

  const startEdit = (row) => {
    setEditId(row.StockOutID);
    setForm({
      quantityOut: String(row.QuantityOut),
      stockOutDate: row.StockOutDate ? String(row.StockOutDate).slice(0, 10) : "",
      stockInID: String(row.StockInID),
    });
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this record?")) return;
    try { await api.delete(`/stockout/${id}`); load(search); }
    catch { setError("Delete failed."); }
  };

  const ic = "w-full rounded-xl border border-line bg-white px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent";

  return (
    <div className="space-y-5">

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-ink">Stock Out</h2>
          <p className="text-muted text-xs mt-0.5">Record items issued out of stock</p>
        </div>
        <button
          type="button"
          onClick={() => { setFormOpen((v) => !v); setEditId(null); setForm(empty); }}
          className="rounded-xl bg-accent text-accent-text px-4 py-2.5 text-sm font-bold shadow active:scale-95 transition"
        >
          {formOpen ? "✕ Close" : "+ Add"}
        </button>
      </div>

      {(formOpen || editId) && (
        <form onSubmit={submit} className="bg-card rounded-2xl border border-line p-5 space-y-4">
          <h3 className="font-semibold text-ink text-sm">
            {editId ? "Edit Record" : "New Stock Out Record"}
          </h3>

          {/* grid-cols-1 on mobile, 2 columns on md+ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* md:col-span-2 — full width on md+ */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Stock In Item *</label>
              <select className={ic} value={form.stockInID} onChange={(e) => setField("stockInID", e.target.value)}>
                <option value="">Select item</option>
                {stockIns.map((s) => (
                  <option key={s.StockInID} value={s.StockInID}>
                    #{s.StockInID} — {s.ItemName} ({s.SupplierName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Quantity Out *</label>
              <input type="number" min="1" className={ic} value={form.quantityOut} onChange={(e) => setField("quantityOut", e.target.value)} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">Stock Out Date *</label>
              <input type="date" className={ic} value={form.stockOutDate} onChange={(e) => setField("stockOutDate", e.target.value)} />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          {message && <p className="text-sm text-green-600">{message}</p>}

          <div className="flex gap-3 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-accent text-accent-text py-3.5 text-sm font-bold disabled:opacity-60 active:scale-95 transition"
            >
              {loading ? "Saving…" : editId ? "Update Record" : "Add Stock Out"}
            </button>
            {editId && (
              <button
                type="button"
                onClick={() => { setEditId(null); setForm(empty); setFormOpen(false); }}
                className="rounded-xl border border-line px-5 py-3.5 text-sm font-medium"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted text-sm">🔍</span>
        <input
          className="w-full rounded-xl border border-line bg-white pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          placeholder="Search by item name…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); load(e.target.value); }}
        />
      </div>

      <p className="text-xs text-muted font-medium">{rows.length} record(s) found</p>

      {/* Mobile cards — hidden on md+ */}
      <div className="md:hidden space-y-3">
        {rows.length === 0 ? (
          <div className="bg-card rounded-2xl border border-line p-8 text-center text-muted text-sm">No records found.</div>
        ) : rows.map((row) => (
          <div key={row.StockOutID} className="bg-card rounded-2xl border border-line p-4 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-bold text-ink text-sm">{row.ItemName}</p>
                <p className="text-xs text-muted">👤 {row.User_Name}</p>
              </div>
              <span className="text-xs bg-surface border border-line rounded-lg px-2 py-1 text-muted">#{row.StockOutID}</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-surface rounded-lg p-2 text-center">
                <p className="text-xs text-muted">Qty Out</p>
                <p className="text-sm font-bold text-red-600">{row.QuantityOut}</p>
              </div>
              <div className="bg-surface rounded-lg p-2 text-center">
                <p className="text-xs text-muted">Total</p>
                <p className="text-sm font-bold text-ink">{row.TotalQuantityOut}</p>
              </div>
              <div className="bg-surface rounded-lg p-2 text-center">
                <p className="text-xs text-muted">Date</p>
                <p className="text-xs font-medium text-ink">{String(row.StockOutDate).slice(0, 10)}</p>
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => startEdit(row)} className="flex-1 rounded-xl border border-accent text-accent py-2.5 text-xs font-bold">Edit</button>
              {isAdmin && (
                <button type="button" onClick={() => remove(row.StockOutID)} className="flex-1 rounded-xl border border-red-300 text-red-600 py-2.5 text-xs font-bold">Delete</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table — hidden below md */}
      <div className="hidden md:block bg-card rounded-2xl border border-line overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              {["#", "Item Name", "Qty Out", "Total Qty Out", "Date", "Recorded By", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted">No records found.</td></tr>
            ) : rows.map((row) => (
              <tr key={row.StockOutID} className="border-t border-line hover:bg-surface/50 transition">
                <td className="px-4 py-3 text-muted">{row.StockOutID}</td>
                <td className="px-4 py-3 font-medium">{row.ItemName}</td>
                <td className="px-4 py-3 text-red-600 font-semibold">{row.QuantityOut}</td>
                <td className="px-4 py-3 font-semibold">{row.TotalQuantityOut}</td>
                <td className="px-4 py-3">{String(row.StockOutDate).slice(0, 10)}</td>
                <td className="px-4 py-3">{row.User_Name}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button type="button" onClick={() => startEdit(row)} className="rounded-lg bg-accent/10 text-accent px-3 py-1.5 text-xs font-bold hover:bg-accent/20">Edit</button>
                    {isAdmin && (
                      <button type="button" onClick={() => remove(row.StockOutID)} className="rounded-lg bg-red-50 text-red-600 px-3 py-1.5 text-xs font-bold hover:bg-red-100">Delete</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
