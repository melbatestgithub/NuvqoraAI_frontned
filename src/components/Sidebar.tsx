
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Bot,
  MessageSquare,
  BookOpen,
  LogOut,
  Sparkles,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  CircleHelp,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const links = [
    {
      to: "/chat",
      label: "AI Assistant",
      description: "Conversations",
      icon: MessageSquare,
    },
    {
      to: "/knowledge",
      label: "Knowledge Base",
      description: "Manage your documents",
      icon: BookOpen,
    },
  ];

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
    } finally {
      navigate("/", { replace: true });
      setLoggingOut(false);
    }
  };

  const initials =
    user?.full_name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U";

  return (
    <aside
      className={`relative z-20 flex h-dvh shrink-0 flex-col border-r border-blue-100/80 bg-gradient-to-b from-[#edf3fc] via-[#f3f6fc] to-[#eaf0fa] text-slate-800 shadow-[4px_0_24px_rgba(30,64,175,0.045)] transition-[width] duration-300 ${
        collapsed ? "w-[76px]" : "w-[250px] xl:w-[270px]"
      }`}
    >
      {/* Brand */}
      <div
        className={`relative flex h-[76px] shrink-0 items-center border-b border-blue-100/80 bg-white/35 backdrop-blur-sm ${
          collapsed ? "justify-center px-3" : "justify-between px-5"
        }`}
      >
        <NavLink to="/" className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-300/50">
            <Bot size={22} strokeWidth={2} />
            <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-[#edf3fc] bg-emerald-500" />
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <h1 className="text-[19px] font-bold tracking-tight text-slate-900">
                Nuvqora<span className="text-blue-600">.</span>
              </h1>
              <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.19em] text-slate-400">
                AI Support Platform
              </p>
            </div>
          )}
        </NavLink>

        {!collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="hidden rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-slate-700 lg:block"
          >
            <PanelLeftClose size={17} />
          </button>
        )}

        {collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            title="Expand sidebar"
            aria-label="Expand sidebar"
            className="absolute -right-3 top-[29px] hidden h-7 w-7 items-center justify-center rounded-full border border-blue-100 bg-white text-slate-500 shadow-md transition hover:text-blue-600 lg:flex"
          >
            <PanelLeftOpen size={14} />
          </button>
        )}
      </div>

      {/* Workspace card */}
      <div className={`${collapsed ? "px-3 pt-6" : "px-4 pt-6"}`}>
        {collapsed ? (
          <div
            title="Your AI workspace"
            className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-blue-200/80 bg-white/70 text-blue-600 shadow-sm"
          >
            <Sparkles size={19} />
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-blue-200/70 bg-gradient-to-br from-white/90 via-blue-50/90 to-indigo-100/70 p-3.5 shadow-sm shadow-blue-900/[0.025]">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm ring-1 ring-blue-100">
                <Sparkles size={17} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-800">
                  AI Workspace
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Your intelligent assistant
                </p>
              </div>

              <span
                className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.12)]"
                title="Workspace available"
              />
            </div>

            <div className="mt-3 flex items-center gap-1.5 border-t border-blue-200/60 pt-3">
              <ShieldCheck size={13} className="text-blue-500" />
              <span className="text-[10px] font-medium text-slate-500">
                Private workspace
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className={`flex-1 overflow-y-auto pt-8 ${collapsed ? "px-2" : "px-3"}`}>
        {!collapsed && (
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Workspace
          </p>
        )}

        <nav className="space-y-1.5">
          {links.map(({ to, label, description, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-3 transition-all duration-200 ${
                  isActive
                    ? "bg-white/85 text-blue-700 shadow-sm ring-1 ring-blue-200/70"
                    : "text-slate-500 hover:bg-white/65 hover:text-slate-900"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-blue-600" />
                  )}

                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition ${
                      isActive
                        ? "bg-blue-50 text-blue-600 shadow-sm ring-1 ring-blue-100"
                        : "bg-white/65 text-slate-500 group-hover:bg-white group-hover:text-slate-700"
                    }`}
                  >
                    <Icon size={18} strokeWidth={1.9} />
                  </div>

                  {!collapsed && (
                    <>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-semibold">{label}</p>
                        <p
                          className={`mt-0.5 text-[10px] ${
                            isActive ? "text-blue-500" : "text-slate-400"
                          }`}
                        >
                          {description}
                        </p>
                      </div>

                      {isActive && (
                        <ChevronRight size={15} className="text-blue-500" />
                      )}
                    </>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {!collapsed && (
          <div className="mt-8 border-t border-blue-100/80 pt-5">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Support
            </p>

            <a
              href="mailto:support@Nuvqora.ai"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium text-slate-500 transition hover:bg-white/65 hover:text-slate-900"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/65 text-slate-500">
                <CircleHelp size={17} />
              </div>
              Help &amp; Support
            </a>
          </div>
        )}
      </div>

      {/* User profile */}
      <div className="shrink-0 border-t border-blue-100/80 bg-white/25 p-3">
        {!collapsed ? (
          <div className="rounded-2xl border border-blue-100/80 bg-white/75 p-3 shadow-sm shadow-blue-900/[0.025]">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white shadow-sm">
                {initials}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold text-slate-800">
                  {user?.full_name || "Nuvqora User"}
                </p>
                <p className="mt-0.5 truncate text-[10px] text-slate-500">
                  {user?.email || "Signed in"}
                </p>
              </div>
            </div>

            <div className="my-3 h-px bg-blue-100" />

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-xs font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={16} />
              {loggingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div
              title={user?.full_name || "Nuvqora User"}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white"
            >
              {initials}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-2.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
            >
              <LogOut size={17} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
