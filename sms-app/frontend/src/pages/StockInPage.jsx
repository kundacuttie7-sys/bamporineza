// Importa useEffect na useState
import { useEffect, useState } from "react";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const ITEMS = [
  "Steel bars", "Wheelbarrows", "Ceramic tiles", "Cement",
  "Painting brush", "Color Paint", "Masonry nails", "Iron sheets",
];

const empty = { itemName: "", description: "", quantityIn: "", supplierName: "", stockInDate: "" };

// Paji ishinzwe gucunga ibintu byinjiye mu bubiko — mobile first
export default function StockInPage() {
  const [form, setForm] = useState(empty);
  const [rows, setRows] = useState([]);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  // Erekana/hisha ifomu ku murikano muto
  const [formOpen, setFormOpen] = useState(false);
  const { isAdmin } = useAuth();

  const load = async (q = "") => {
    try {
      const { data } = await api.get("/stockin", { params: q ? { search: q } : {} });
      setRows(data);
    } catch { setError("Failed to load records."); }
  };

  useEffect(() => { load(); }, []);

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError(""); setMessage("");
    if (!form.itemName || !form.quantityIn || !form.supplierName || !form.stockInDate) {
      setError("All required fields must be filled."); return;
    }
    setLoading(true);
    try {
      if (editId) {
        await api.put(`/stockin/${editId}`, form);
        setMessage("Record updated successfully.");
      } else {
        await api.post("/stockin", form);
        setMessage("Stock In record added successfully.");
      }
      setForm(empty); setEditId(null); setFormOpen(false); load(search);
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed.");
    } finally { setLoading(false); }
  };

  const startEdit = (row) => {
    setEditId(row.StockInID);
    setForm({
      itemName: row.ItemName,
      description: row.Description || "",
      quantityIn: String(row.QuantityIn),
      supplierName: row.SupplierName,
      stockInDate: row.StockInDate ? String(row.StockInDate).slice(0, 10) : "",
    });
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this record?")) return;
    try { await api.delete(`/stockin/${id}`); load(search); }
    catch { setError("Delete failed."); }
  };

  const ic = "w-full rounded-xl border border-line bg-white px-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent";

  return (
    <div className="space-y-5">

      {/* ── Page header ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-ink">Stock In</h2>
          <p className="text-muted text-xs mt-0.5">Record items received into stock</p>
        </div>
        {/* Butoni yo gufungura ifomu ku murikano muto */}
        <button
          type="button"
          onClick={() => { setFormOpen((v) => !v); setEditId(null); setForm(empty); }}
          className="rounded-xl bg-accent text-accent-text px-4 py-2.5 text-sm font-bold shadow active:scale-95 transition"
        >
          {formOpen ? "✕ Close" : "+ Add"}
        </button>
      </div>

      {/* ── Form — erekana/hisha ku murikano muto ──────────────────── */}
      {(formOpen || editId) && (
        <form onSubmit={submit} className="bg-card rounded-2xl border border-line p-5 space-y-4">
          <h3 className="font-semibold text-ink text-sm">
            {editId ? "Edit Record" : "New Stock In Record"}
          </h3>

          {/* Ifomu: inkingi 1 ku mobile, 2 ku md+ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">
                Item Name *
              </label>
              <select className={ic} value={form.itemName} onChange={(e) => setField("itemName", e.target.value)}>
                <option value="">Select item</option>
                {ITEMS.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">
                Description
              </label>
              <input className={ic} value={form.description} onChange={(e) => setField("description", e.target.value)} placeholder="Optional" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">
                Quantity In *
              </label>
              <input type="number" min="1" className={ic} value={form.quantityIn} onChange={(e) => setField("quantityIn", e.target.value)} />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">
                Supplier Name *
              </label>
              <input className={ic} value={form.supplierName} onChange={(e) => setField("supplierName", e.target.value)} />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">
                Stock In Date *
              </label>
              <input type="date" className={ic} value={form.stockInDate} onChange={(e) => setField("stockInDate", e.target.value)} />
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
              {loading ? "Saving…" : editId ? "Update Record" : "Add Stock In"}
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

      {/* ── Search bar ──────────────────────────────────────────────── */}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted text-sm">🔍</span>
        <input
          className="w-full rounded-xl border border-line bg-white pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          placeholder="Search by item, supplier…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); load(e.target.value); }}
        />
      </div>

      {/* ── Records count ────────────────────────────────────────────── */}
      <p className="text-xs text-muted font-medium">{rows.length} record(s) found</p>

      {/* ── MOBILE: Card list ─────────────────────────────────────────── */}
      <div className="md:hidden space-y-3">
        {rows.length === 0 ? (
          <div className="bg-card rounded-2xl border border-line p-8 text-center text-muted text-sm">
            No records found.
          </div>
        ) : rows.map((row) => (
          <div key={row.StockInID} className="bg-card rounded-2xl border border-line p-4 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-bold text-ink text-sm">{row.ItemName}</p>
                <p className="text-xs text-muted">{row.SupplierName}</p>
              </div>
              <span className="text-xs bg-surface border border-line rounded-lg px-2 py-1 text-muted">
                #{row.StockInID}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="bg-surface rounded-lg p-2 text-center">
                <p className="text-xs text-muted">Qty In</p>
                <p className="text-sm font-bold text-ink">{row.QuantityIn}</p>
              </div>
              <div className="bg-surface rounded-lg p-2 text-center">
                <p className="text-xs text-muted">Total</p>
                <p className="text-sm font-bold text-ink">{row.TotalQuantityIn}</p>
              </div>
              <div className="bg-surface rounded-lg p-2 text-center">
                <p className="text-xs text-muted">Date</p>
                <p className="text-xs font-medium text-ink">{String(row.StockInDate).slice(0, 10)}</p>
              </div>
            </div>
            {row.Description && <p className="text-xs text-muted">📝 {row.Description}</p>}
            <p className="text-xs text-muted">👤 {row.User_Name}</p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => startEdit(row)}
                className="flex-1 rounded-xl border border-accent text-accent py-2.5 text-xs font-bold"
              >
                Edit
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => remove(row.StockInID)}
                  className="flex-1 rounded-xl border border-red-300 text-red-600 py-2.5 text-xs font-bold"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* ── DESKTOP: Table ───────────────────────────────────────────── */}
      <div className="hidden md:block bg-card rounded-2xl border border-line overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
            <tr>
              {["#", "Item Name", "Description", "Qty In", "Total Qty In", "Supplier", "Date", "Recorded By", "Actions"].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-muted">No records found.</td></tr>
            ) : rows.map((row) => (
              <tr key={row.StockInID} className="border-t border-line hover:bg-surface/50 transition">
                <td className="px-4 py-3 text-muted">{row.StockInID}</td>
                <td className="px-4 py-3 font-medium">{row.ItemName}</td>
                <td className="px-4 py-3 text-muted">{row.Description}</td>
                <td className="px-4 py-3">{row.QuantityIn}</td>
                <td className="px-4 py-3 font-semibold">{row.TotalQuantityIn}</td>
                <td className="px-4 py-3">{row.SupplierName}</td>
                <td className="px-4 py-3">{String(row.StockInDate).slice(0, 10)}</td>
                <td className="px-4 py-3">{row.User_Name}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button type="button" onClick={() => startEdit(row)} className="rounded-lg bg-accent/10 text-accent px-3 py-1.5 text-xs font-bold hover:bg-accent/20">Edit</button>
                    {isAdmin && (
                      <button type="button" onClick={() => remove(row.StockInID)} className="rounded-lg bg-red-50 text-red-600 px-3 py-1.5 text-xs font-bold hover:bg-red-100">Delete</button>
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
