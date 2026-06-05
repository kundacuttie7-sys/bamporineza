/**
 * ES Module | src/components/AppLayout.jsx
 * Main shell layout with sidebar (desktop) and bottom nav (mobile).
 * Renders the current page via <Outlet />.
 *
 * Custom hooks used:
 * - useAuth()     — from AuthContext. Provides: { user, logout, isAdmin }
 * - useLocation() — from react-router-dom. Used to determine active bottom-nav item on mobile.
 *
 * Tailwind responsive breakpoints used:
 * - lg:hidden        — hide mobile top bar / drawer on large screens
 * - hidden lg:flex   — show desktop sidebar only on large screens
 * - md:hidden        — hide mobile bottom nav on medium+ screens (lg:hidden on nav)
 *
 * Complex logic:
 * - SidebarContent is defined as an inner component so it can be reused in both
 *   the desktop sidebar and the mobile drawer without duplication.
 * - menuOpen state controls the mobile drawer overlay and panel visibility.
 * - isActive on bottom nav manually checks pathname because NavLink's "end" prop
 *   behaves differently in a flat nav vs nested routes.
 */

import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

const NAV = [
  { to: "/", label: "Stock In", icon: "📦" },
  { to: "/stockout", label: "Stock Out", icon: "📤" },
  { to: "/reports", label: "Reports", icon: "📊" },
];
const ADMIN_NAV = [{ to: "/users", label: "User Management", icon: "👥" }];

export default function AppLayout() {
  const { user, logout, isAdmin } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const links = isAdmin ? [...NAV, ...ADMIN_NAV] : NAV;

  const navCls = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
      isActive
        ? "bg-accent text-accent-text font-semibold"
        : "text-white/70 hover:text-white hover:bg-white/10 font-normal"
    }`;

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-4 py-5 border-b border-white/10">
        <p className="text-xs text-accent/80 font-medium mb-0.5">DAB Enterprise LTD</p>
        <h1 className="text-base font-semibold text-white">Store Management</h1>
        {user && (
          <div className="mt-3 flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-accent/20 text-accent flex items-center justify-center text-xs font-semibold flex-shrink-0">
              {user.username?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.username}</p>
              <p className={`text-xs ${isAdmin ? "text-accent" : "text-white/50"}`}>
                {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
              </p>
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === "/"}
            className={navCls}
            onClick={() => setMenuOpen(false)}
          >
            <span className="text-base leading-none">{link.icon}</span>
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-4 border-t border-white/10 pt-3">
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors font-normal"
        >
          <span className="text-base leading-none">↩</span>
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface text-ink">

      {/* Mobile top bar — hidden on lg+ */}
      <header className="lg:hidden sticky top-0 z-40 bg-sidebar flex items-center justify-between px-4 py-3 border-b border-white/10">
        <div>
          <p className="text-xs text-white/50">DAB Enterprise LTD</p>
          <h1 className="text-sm font-semibold text-white leading-tight">Store Management</h1>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/10 text-white"
          aria-label="Open menu"
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </header>

      {/* Mobile drawer overlay + panel */}
      {menuOpen && (
        <>
          <div className="lg:hidden fixed inset-0 z-50 bg-black/40" onClick={() => setMenuOpen(false)} />
          <div className="lg:hidden fixed inset-y-0 left-0 z-50 w-68 bg-sidebar shadow-xl">
            <div className="flex justify-end p-3">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/10 text-white text-sm"
              >
                ✕
              </button>
            </div>
            <SidebarContent />
          </div>
        </>
      )}

      {/* Desktop sidebar + main content — visible on lg+ */}
      <div className="hidden lg:flex">
        <aside className="fixed inset-y-0 left-0 w-60 bg-sidebar z-30 flex flex-col border-r border-white/5">
          <SidebarContent />
        </aside>
        <main className="ml-60 flex-1 min-h-screen p-7">
          <Outlet />
        </main>
      </div>

      {/* Mobile page content */}
      <main className="lg:hidden pb-20 px-4 pt-4">
        <Outlet />
      </main>

      {/* Mobile bottom nav — hidden on lg+ */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-sidebar border-t border-white/10 flex">
        {links.map((link) => {
          const isActive = link.to === "/" ? location.pathname === "/" : location.pathname.startsWith(link.to);
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-colors ${
                isActive ? "text-accent" : "text-white/50"
              }`}
            >
              <span className="text-lg leading-none">{link.icon}</span>
              <span className="text-[10px] font-medium">{link.label.split(" ")[0]}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
