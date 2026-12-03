import { Link, NavLink } from "react-router-dom";
import { Activity, LayoutDashboard, ShieldAlert, Store, Terminal, Utensils } from "lucide-react";
import { ENV } from "@/config/env";
import { cn } from "@/utils/cn";

export function StudioLayout({ children }) {
  const canWrite = ENV.IS_DEV && ENV.ENABLE_UNSAFE_DEMO_TOOLS;

  const links = [
    { to: "/studio", label: "Overview", icon: LayoutDashboard, end: true },
    { to: "/studio/restaurants", label: "Restaurants", icon: Store },
    { to: "/ops/health", label: "Service Health", icon: Activity },
    ...(ENV.IS_DEV ? [{ to: "/dev/api-console", label: "API Console", icon: Terminal }] : []),
    { to: "/", label: "Public Website", icon: Utensils },
  ];

  return (
    <div className="min-h-screen bg-[#faf6f0] text-[#28232d] flex flex-col lg:flex-row">
      {/* Dark Ink Sidebar */}
      <aside className="bg-[#28232d] text-[#faf6f0] w-full lg:w-68 lg:min-h-screen shrink-0 p-6 flex flex-col justify-between">
        <div>
          <Link to="/studio" className="font-editorial text-2xl text-white block">
            zomato studio
          </Link>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#eab957]">
            Kitchen & Ops Console
          </span>

          <nav className="mt-8 flex flex-wrap lg:flex-col gap-2">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors",
                      isActive
                        ? "bg-[#e86d51] text-white"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 rounded-2xl border border-white/15 bg-white/5 p-4 text-xs text-white/75">
          <p className="font-bold text-white flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-[#eab957]" />
            {canWrite ? "Local Demo Writes ON" : "Read-Only Mode"}
          </p>
          <p className="mt-1">
            {canWrite
              ? "LOCAL DEV ONLY: Unauthenticated restaurant & food writes enabled."
              : "Write actions disabled because Restaurant Service has no owner auth yet."}
          </p>
        </div>
      </aside>

      <main className="flex-1 p-5 sm:p-8 lg:p-12 overflow-x-hidden">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
