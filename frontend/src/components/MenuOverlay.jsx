import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ArrowUpRight, Utensils, Bike, Store, Activity, ShoppingBag, User } from "lucide-react";
import { ENV } from "@/config/env";

const MENU_LINKS = [
  { num: "01", label: "Home", to: "/", desc: "Editorial showcase & seasonal food stories", accent: "#E86D51", icon: Utensils },
  { num: "02", label: "Explore Restaurants", to: "/explore", desc: "Live directory from Restaurant Service", accent: "#91A987", icon: Store },
  { num: "03", label: "Your Cart", to: "/cart", desc: "Review items & place an order", accent: "#EAB957", icon: ShoppingBag },
  { num: "04", label: "Customer Account", to: "/account", desc: "Order history, tracking & favourites", accent: "#A58DBB", icon: User },
  { num: "05", label: "Rider Portal", to: "/rider/dashboard", desc: "Availability & live delivery lifecycle", accent: "#514054", icon: Bike },
  { num: "06", label: "Restaurant Studio", to: "/studio", desc: "Manage kitchens & menus", accent: "#E7A3AC", icon: Store },
  { num: "07", label: "Service Health", to: "/ops/health", desc: "Gateway & microservice status monitor", accent: "#91A987", icon: Activity },
];

export function MenuOverlay({ open, onClose }) {
  const overlayRef = useRef(null);
  const linksRef = useRef([]);
  const [hovered, setHovered] = useState(MENU_LINKS[0]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (open) {
      el.style.pointerEvents = "auto";
      if (reduced) {
        gsap.set(el, { clipPath: "circle(150% at calc(100% - 44px) 40px)", opacity: 1 });
        gsap.set(linksRef.current, { y: 0, opacity: 1 });
      } else {
        const tl = gsap.timeline();
        tl.fromTo(
          el,
          { clipPath: "circle(0% at calc(100% - 44px) 40px)", opacity: 1 },
          { clipPath: "circle(150% at calc(100% - 44px) 40px)", duration: 0.75, ease: "expo.inOut" }
        ).fromTo(
          linksRef.current.filter(Boolean),
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55, stagger: 0.04, ease: "expo.out" },
          "-=0.35"
        );
      }
    } else {
      if (reduced) {
        gsap.set(el, { clipPath: "circle(0% at calc(100% - 44px) 40px)", opacity: 0 });
        el.style.pointerEvents = "none";
      } else {
        gsap.to(el, {
          clipPath: "circle(0% at calc(100% - 44px) 40px)",
          duration: 0.55,
          ease: "expo.inOut",
          onComplete: () => {
            el.style.pointerEvents = "none";
          },
        });
      }
    }
  }, [open]);

  const HoveredIcon = hovered.icon;

  return (
    <div
      ref={overlayRef}
      aria-hidden={!open}
      style={{ clipPath: "circle(0% at calc(100% - 44px) 40px)", pointerEvents: "none" }}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#faf6f0] px-6 py-24 text-[#28232d] md:px-16 lg:px-24 overflow-y-auto"
    >
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center my-auto">
        {/* Preview Card (Desktop) */}
        <div className="hidden lg:col-span-5 lg:block">
          <div
            className="flex h-[380px] flex-col justify-between rounded-3xl p-8 text-[#28232d] shadow-lg transition-colors duration-500"
            style={{ backgroundColor: hovered.accent }}
          >
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-white/85 px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
                Section {hovered.num}
              </span>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/85">
                <HoveredIcon className="h-6 w-6" />
              </div>
            </div>
            <div>
              <h3 className="font-editorial text-4xl text-white drop-shadow-xs">{hovered.label}</h3>
              <p className="mt-2 text-sm font-medium text-white/90">{hovered.desc}</p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="lg:col-span-7 flex flex-col gap-3" aria-label="Full screen menu">
          {MENU_LINKS.map((item, idx) => (
            <Link
              key={item.to}
              ref={(el) => (linksRef.current[idx] = el)}
              to={item.to}
              onClick={onClose}
              onMouseEnter={() => setHovered(item)}
              className="group flex items-center justify-between border-b border-[#28232d]/10 py-3 transition-all hover:pl-3"
            >
              <div className="flex items-baseline gap-4">
                <span className="text-xs font-semibold tracking-widest text-[#28232d]/45">
                  {item.num}
                </span>
                <span className="font-editorial text-2xl sm:text-4xl text-[#28232d] group-hover:text-[#e86d51] transition-colors">
                  {item.label}
                </span>
              </div>
              <ArrowUpRight className="h-5 w-5 text-[#28232d]/40 group-hover:text-[#e86d51] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          ))}

          {ENV.IS_DEV && (
            <Link
              to="/dev/api-console"
              onClick={onClose}
              className="mt-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#514054] hover:text-[#e86d51]"
            >
              Developer API Console (Local Dev) <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </nav>
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-[#28232d]/10 pt-6 text-xs text-[#5a5260]">
        <span>Press ESC to close</span>
        <span>Zomato Microservices Platform</span>
      </div>
    </div>
  );
}
