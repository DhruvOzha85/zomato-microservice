import { Link, NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, LogOut, ShoppingBag, Store, UtensilsCrossed } from "lucide-react";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { useCart } from "@/context/CartContext";
import { cn } from "@/utils/cn";

export function CustomerLayout({ children }) {
  const { user, logout } = useCustomerAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const links = [
    { to: "/account", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/account/orders", label: "My Orders", icon: UtensilsCrossed },
    { to: "/explore", label: "Explore", icon: Store },
    { to: "/cart", label: `Cart (${itemCount})`, icon: ShoppingBag },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#faf6f0] text-[#28232d] flex flex-col lg:flex-row">
      {/* Deep Plum Sidebar */}
      <aside className="bg-[#514054] text-[#faf6f0] w-full lg:w-68 lg:min-h-screen shrink-0 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between lg:block">
            <Link to="/" className="font-editorial text-3xl text-white">
              zomato
            </Link>
            <span className="lg:mt-1 lg:block text-[11px] font-bold uppercase tracking-widest text-[#eab957]">
              Customer Account
            </span>
          </div>

          <nav className="mt-6 lg:mt-10 flex flex-wrap lg:flex-col gap-2">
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
                        ? "bg-[#faf6f0] text-[#28232d]"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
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

        <div className="mt-6 border-t border-white/15 pt-5 flex items-center justify-between lg:block">
          <p className="text-xs text-white/70 truncate">
            {user?.email || "Authenticated Customer"}
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="lg:mt-3 inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-5 sm:p-8 lg:p-12 overflow-x-hidden">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
