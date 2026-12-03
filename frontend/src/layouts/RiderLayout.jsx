import { Link, NavLink, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bike, LayoutDashboard, LogOut, Navigation, Store } from "lucide-react";
import { useRiderAuth } from "@/context/RiderAuthContext";
import { riderApiService } from "@/api/riderApi";
import { cn } from "@/utils/cn";

export function RiderLayout({ children }) {
  const { rider, clearRiderSession } = useRiderAuth();
  const navigate = useNavigate();

  const logoutMutation = useMutation({
    mutationFn: riderApiService.logout,
    onSuccess: () => {
      clearRiderSession();
      toast.success("Rider logged out");
      navigate("/rider/login");
    },
    onError: (err) => {
      toast.error(err.message || "Unable to logout");
    },
  });

  const links = [
    { to: "/rider/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/rider/current-delivery", label: "Current Delivery", icon: Navigation },
    { to: "/", label: "Public Site", icon: Store },
  ];

  return (
    <div className="min-h-screen bg-[#1d1822] text-[#faf6f0] flex flex-col lg:flex-row">
      <aside className="bg-[#282130] border-b lg:border-b-0 lg:border-r border-[#3a3145] w-full lg:w-68 lg:min-h-screen shrink-0 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between lg:block">
            <Link to="/rider/dashboard" className="inline-flex items-center gap-2 font-editorial text-2xl text-white">
              <Bike className="h-6 w-6 text-[#e86d51]" />
              zomato rider
            </Link>
            <span className="lg:mt-1 lg:block text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              Fleet Operations
            </span>
          </div>

          <nav className="mt-6 lg:mt-10 flex flex-wrap lg:flex-col gap-2">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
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

        <div className="mt-6 border-t border-[#3a3145] pt-5 flex items-center justify-between lg:block">
          <div className="text-xs text-white/70 truncate">
            <p className="font-semibold text-white">{rider?.name || "Rider"}</p>
            <p className="truncate">{rider?.email || ""}</p>
          </div>
          <button
            type="button"
            disabled={logoutMutation.isPending}
            onClick={() => logoutMutation.mutate()}
            className="lg:mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            {logoutMutation.isPending ? "Signing out..." : "Logout"}
          </button>
        </div>
      </aside>

      <main className="flex-1 p-5 sm:p-8 lg:p-12 overflow-x-hidden">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
