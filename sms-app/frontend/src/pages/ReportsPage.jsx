/**
 * ES Module | src/pages/ReportsPage.jsx
 * Daily stock status report: shows items received, issued, and remaining for a selected date.
 *
 * No custom hooks used (uses useState only).
 *
 * Tailwind responsive breakpoints used:
 * - md:hidden          — mobile item cards shown only below md
 * - hidden md:block    — desktop table shown only on md+
 * - grid-cols-3        — summary stat cards always in 3 columns
 * - no-print           — Tailwind custom class (defined in index.css) hides controls when printing
 * - print:block        — shows print-only header during window.print()
 * - print-area         — custom class (index.css) applies print-friendly border and layout
 *
 * Complex logic:
 * - totals: computed via Array.reduce() over report items to sum up
 *   TotalQuantityIn, TotalQuantityOut, and RemainingQty for the summary cards.
 * - window.print(): triggers the browser's native print dialog to print the report.
 *   Print styles in index.css hide non-essential UI and format the table for paper.
 */

import { useState } from "react";
import api from "../api/client.js";

const today = () => new Date().toISOString().slice(0, 10);

export default function ReportsPage() {
  const [date, setDate] = useState(today());
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setError(""); setLoading(true);
    try {
      const { data } = await api.get("/reports", { params: { date } });
      setReport(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load report.");
    } finally { setLoading(false); }
  };

  // Sum all report rows into a single totals object for the summary cards
  const totals = report?.report?.reduce(
    (acc, r) => ({
      in: acc.in + r.TotalQuantityIn,
      out: acc.out + r.TotalQuantityOut,
      rem: acc.rem + r.RemainingQty,
    }),
    { in: 0, out: 0, rem: 0 }
  );

  return (
    <div className="space-y-5">

      <div>
        <h2 className="text-xl font-bold text-ink">Daily Stock Report</h2>
        <p className="text-muted text-xs mt-0.5">Items received, issued and remaining</p>
      </div>

      {/* no-print — hidden when printing */}
      <div className="bg-card rounded-2xl border border-line p-5 no-print">
        <label className="block text-xs font-semibold text-muted mb-1.5 uppercase tracking-wide">
          Select Date
        </label>
        <div className="flex gap-3 items-center">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="flex-1 rounded-xl border border-line bg-surface px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="rounded-xl bg-accent text-accent-text px-5 py-3 text-sm font-bold disabled:opacity-60 active:scale-95 transition whitespace-nowrap"
          >
            {loading ? "…" : "Generate"}
          </button>
        </div>
        {report && (
          <button
            type="button"
            onClick={() => window.print()}
            className="mt-3 w-full rounded-xl border-2 border-ink text-ink py-3 text-sm font-bold hover:bg-ink hover:text-white transition active:scale-95"
          >
            🖨️ Print Report
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {report && (
        <>
          {/* Summary cards — always 3 columns */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-card rounded-2xl border border-line p-4 text-center">
              <p className="text-xs text-muted font-medium">Received</p>
              <p className="text-2xl font-black text-green-600 mt-1">{totals.in}</p>
            </div>
            <div className="bg-card rounded-2xl border border-line p-4 text-center">
              <p className="text-xs text-muted font-medium">Issued</p>
              <p className="text-2xl font-black text-red-600 mt-1">{totals.out}</p>
            </div>
            <div className="bg-card rounded-2xl border border-line p-4 text-center">
              <p className="text-xs text-muted font-medium">Remaining</p>
              <p className={`text-2xl font-black mt-1 ${totals.rem < 0 ? "text-red-600" : "text-ink"}`}>
                {totals.rem}
              </p>
            </div>
          </div>

          {/* print:block — visible only when printing */}
          <div className="hidden print:block mb-4">
            <h1 className="text-xl font-black">DAB Enterprise LTD</h1>
            <p className="text-sm">Daily Stock Status Report — {report.date}</p>
          </div>

          {/* Mobile item cards — hidden on md+ | print-area applies print styles */}
          <div className="md:hidden space-y-3 print-area">
            {report.report.length === 0 ? (
              <div className="bg-card rounded-2xl border border-line p-8 text-center text-muted text-sm">
                No stock activity found for {report.date}.
              </div>
            ) : report.report.map((row, i) => (
              <div key={i} className="bg-card rounded-2xl border border-line p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="font-bold text-ink text-sm">{row.ItemName}</p>
                  <span className="text-xs text-muted bg-surface border border-line rounded-lg px-2 py-1">#{i + 1}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-green-50 rounded-xl p-2.5 text-center">
                    <p className="text-xs text-green-600 font-medium">In</p>
                    <p className="text-base font-black text-green-700">{row.TotalQuantityIn}</p>
                  </div>
                  <div className="bg-red-50 rounded-xl p-2.5 text-center">
                    <p className="text-xs text-red-600 font-medium">Out</p>
                    <p className="text-base font-black text-red-700">{row.TotalQuantityOut}</p>
                  </div>
                  <div className={`rounded-xl p-2.5 text-center ${row.RemainingQty < 0 ? "bg-red-50" : "bg-surface"}`}>
                    <p className="text-xs text-muted font-medium">Left</p>
                    <p className={`text-base font-black ${row.RemainingQty < 0 ? "text-red-700" : "text-ink"}`}>
                      {row.RemainingQty}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop table — hidden below md | print-area applies print styles */}
          <div className="hidden md:block bg-card rounded-2xl border border-line overflow-x-auto print-area">
            <div className="px-6 py-4 border-b border-line bg-surface flex justify-between items-center">
              <div>
                <p className="font-bold text-ink">DAB Enterprise LTD — Daily Stock Status Report</p>
                <p className="text-xs text-muted mt-0.5">Date: {report.date}</p>
              </div>
              <span className="text-sm text-muted no-print">{report.report.length} item(s)</span>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  {["#", "Item Name", "Total Qty Received", "Total Qty Issued", "Remaining Qty"].map((h) => (
                    <th key={h} className="px-4 py-3 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {report.report.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-muted">No stock activity found for {report.date}.</td></tr>
                ) : report.report.map((row, i) => (
                  <tr key={i} className="border-t border-line hover:bg-surface/50 transition">
                    <td className="px-4 py-3 text-muted">{i + 1}</td>
                    <td className="px-4 py-3 font-medium">{row.ItemName}</td>
                    <td className="px-4 py-3 text-green-700 font-semibold">{row.TotalQuantityIn}</td>
                    <td className="px-4 py-3 text-red-600 font-semibold">{row.TotalQuantityOut}</td>
                    <td className={`px-4 py-3 font-black ${row.RemainingQty < 0 ? "text-red-600" : "text-ink"}`}>
                      {row.RemainingQty}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
