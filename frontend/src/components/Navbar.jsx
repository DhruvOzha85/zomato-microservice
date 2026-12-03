import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ShoppingBag, Search, User, Bike } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { MenuOverlay } from "./MenuOverlay";
import { cn } from "@/utils/cn";

export function Navbar({ transparent = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { itemCount } = useCart();
  const { isAuthenticated } = useCustomerAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        navigate("/explore");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);

  const useLightText = transparent && !scrolled && !menuOpen;

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-[60] transition-all duration-300",
          scrolled || !transparent
            ? "bg-[#faf6f0]/92 backdrop-blur-md border-b border-[#28232d]/10"
            : "bg-transparent"
        )}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5 group">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e86d51] text-white font-editorial text-xl shadow-xs">
              z
            </span>
            <span
              className={cn(
                "font-editorial text-2xl tracking-tight transition-colors",
                useLightText ? "text-white" : "text-[#28232d]"
              )}
            >
              zomato
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/explore"
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                useLightText
                  ? "bg-white/15 text-white hover:bg-white/25"
                  : "bg-[#28232d]/6 text-[#28232d] hover:bg-[#28232d]/12"
              )}
            >
              <Search className="h-4 w-4" />
              <span>Explore</span>
              <kbd className="hidden lg:inline-block rounded bg-black/10 px-1.5 py-0.5 text-[10px]">
                ⌘K
              </kbd>
            </Link>

            <Link
              to="/rider/dashboard"
              className={cn(
                "inline-flex items-center gap-1.5 text-sm font-semibold transition-colors",
                useLightText ? "text-white/90 hover:text-white" : "text-[#28232d]/80 hover:text-[#28232d]"
              )}
            >
              <Bike className="h-4 w-4" />
              Rider
            </Link>

            <Link
              to={isAuthenticated ? "/account" : "/login"}
              className={cn(
                "inline-flex items-center gap-1.5 text-sm font-semibold transition-colors",
                useLightText ? "text-white/90 hover:text-white" : "text-[#28232d]/80 hover:text-[#28232d]"
              )}
            >
              <User className="h-4 w-4" />
              {isAuthenticated ? "Account" : "Sign in"}
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/cart"
              aria-label={`Shopping cart with ${itemCount} items`}
              className={cn(
                "relative flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-all",
                useLightText
                  ? "bg-white text-[#28232d] hover:bg-[#faf6f0]"
                  : "bg-[#28232d] text-[#faf6f0] hover:bg-[#3d3545]"
              )}
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              {itemCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e86d51] px-1.5 text-[11px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className={cn(
                "relative flex h-11 w-11 flex-col items-center justify-center gap-1.5 rounded-full transition-colors cursor-pointer",
                menuOpen
                  ? "bg-[#28232d] text-[#faf6f0]"
                  : useLightText
                  ? "bg-white/20 text-white hover:bg-white/30"
                  : "bg-[#28232d]/8 text-[#28232d] hover:bg-[#28232d]/15"
              )}
            >
              <span
                className={cn(
                  "h-0.5 w-5 rounded-full bg-current transition-transform duration-300",
                  menuOpen && "translate-y-2 rotate-45"
                )}
              />
              <span
                className={cn(
                  "h-0.5 w-5 rounded-full bg-current transition-opacity duration-200",
                  menuOpen && "opacity-0"
                )}
              />
              <span
                className={cn(
                  "h-0.5 w-5 rounded-full bg-current transition-transform duration-300",
                  menuOpen && "-translate-y-2 -rotate-45"
                )}
              />
            </button>
          </div>
        </div>
      </header>

      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
