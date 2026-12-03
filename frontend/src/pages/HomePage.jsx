import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Bike,
  ChefHat,
  Clock,
  MapPin,
  ShoppingBag,
  Sparkles,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { PublicLayout } from "@/layouts/PublicLayout";
import { HeroSlider } from "@/components/HeroSlider";
import { restaurantApiService } from "@/api/restaurantApi";
import { queryKeys } from "@/api/queryKeys";
import { Skeleton } from "@/components/ui/Primitives";

gsap.registerPlugin(ScrollTrigger);

const CATEGORIES = [
  { name: "Comfort Food", note: "Warm bowls & wood-fired crusts", color: "#E86D51" },
  { name: "Street Food", note: "Crisp chaats & charred skewers", color: "#EAB957" },
  { name: "Fresh & Healthy", note: "Seasonal greens & grain bowls", color: "#91A987" },
  { name: "Desserts", note: "Artisan tarts & midnight sweets", color: "#A58DBB" },
];

const JOURNEY_STEPS = [
  { step: "01", title: "Explore real kitchens", desc: "Browse live restaurants and menus served directly from Restaurant Service.", icon: Store },
  { step: "02", title: "Craft your order", desc: "Build your bag with clear item quantities and save delivery addresses locally.", icon: ShoppingBag },
  { step: "03", title: "Event-driven dispatch", desc: "Orders publish through RabbitMQ so available online riders can accept and deliver.", icon: Bike },
  { step: "04", title: "Follow every milestone", desc: "Track real backend status transitions from PLACED through DELIVERED.", icon: Clock },
];

export function HomePage() {
  const sectionsRef = useRef(null);

  const { data: restaurants = [], isLoading, isError } = useQuery({
    queryKey: queryKeys.restaurants,
    queryFn: restaurantApiService.getAll,
    retry: 1,
  });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !sectionsRef.current) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray(".reveal-block").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 86%", once: true },
          }
        );
      });
    }, sectionsRef);

    return () => ctx.revert();
  }, []);

  const featured = restaurants.slice(0, 6);

  return (
    <PublicLayout transparentNav>
      <HeroSlider />

      <div ref={sectionsRef}>
        {/* Saffron Secondary Section: Categories & Ordering Journey */}
        <section className="bg-[#eab957] px-4 py-20 text-[#28232d] sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="reveal-block flex flex-wrap items-end justify-between gap-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#28232d]/70">
                  Curated Moods
                </span>
                <h2 className="mt-2 font-editorial text-4xl sm:text-5xl">
                  Four ways to set the table.
                </h2>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-[#28232d] px-6 py-3 text-sm font-semibold text-[#faf6f0] hover:bg-[#3d3545]"
              >
                Browse all kitchens <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="reveal-block mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.name}
                  to="/explore"
                  className="group flex flex-col justify-between rounded-3xl bg-[#faf6f0] p-7 transition-transform duration-300 hover:-translate-y-1.5"
                >
                  <div
                    className="h-12 w-12 rounded-2xl flex items-center justify-center text-white"
                    style={{ backgroundColor: cat.color }}
                  >
                    <UtensilsCrossed className="h-5 w-5" />
                  </div>
                  <div className="mt-8">
                    <h3 className="font-editorial text-2xl">{cat.name}</h3>
                    <p className="mt-1.5 text-sm text-[#5a5260]">{cat.note}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Pistachio Discovery Section: Live Restaurants */}
        <section id="discover-section" className="bg-[#91a987] px-4 py-24 text-[#28232d] sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="reveal-block flex flex-wrap items-end justify-between gap-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#28232d]/75">
                  Live Directory · Restaurant Service
                </span>
                <h2 className="mt-2 font-editorial text-4xl text-[#faf6f0] sm:text-5xl">
                  Kitchens open for discovery.
                </h2>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-[#faf6f0] px-6 py-3 text-sm font-semibold text-[#28232d] hover:bg-white"
              >
                Full directory <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="reveal-block mt-12">
              {isLoading ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3].map((n) => (
                    <Skeleton key={n} className="h-56 rounded-3xl bg-white/30" />
                  ))}
                </div>
              ) : isError ? (
                <div className="rounded-3xl bg-[#faf6f0] p-8 text-center">
                  <p className="font-editorial text-2xl">Restaurant Service is currently unreachable</p>
                  <p className="mt-2 text-sm text-[#5a5260]">
                    Ensure API Gateway (:4000) and Restaurant Service (:5002) are running to load live kitchens.
                  </p>
                  <Link
                    to="/ops/health"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#28232d] px-5 py-2.5 text-xs font-semibold text-white"
                  >
                    Check Service Health <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : featured.length === 0 ? (
                <div className="rounded-3xl bg-[#faf6f0] p-8 text-center">
                  <p className="font-editorial text-2xl">No restaurants registered yet</p>
                  <p className="mt-2 text-sm text-[#5a5260]">
                    No kitchens exist in the database yet. Visit Restaurant Studio in local development mode to add one.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {featured.map((rest) => (
                    <Link
                      key={rest._id}
                      to={`/restaurant/${rest._id}`}
                      className="group flex flex-col justify-between rounded-3xl bg-[#faf6f0] p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e86d51]/15 text-[#e86d51]">
                          <ChefHat className="h-6 w-6" />
                        </div>
                        <span className="rounded-full bg-[#28232d]/6 px-3 py-1 text-xs font-semibold text-[#5a5260]">
                          View Menu
                        </span>
                      </div>
                      <div className="mt-8">
                        <h3 className="font-editorial text-2xl text-[#28232d] group-hover:text-[#e86d51] transition-colors">
                          {rest.name}
                        </h3>
                        <p className="mt-2 flex items-center gap-1.5 text-sm text-[#5a5260]">
                          <MapPin className="h-4 w-4 shrink-0 text-[#91a987]" />
                          {rest.address}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Berry Editorial Section: How It Works + CTAs */}
        <section className="bg-[#a58dbb] px-4 py-24 text-[#faf6f0] sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="reveal-block max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-white/80">
                <Sparkles className="h-3.5 w-3.5" /> Microservices Flow
              </span>
              <h2 className="mt-3 font-editorial text-4xl sm:text-5xl">
                From kitchen pass to doorstep, choreographed by events.
              </h2>
            </div>

            <div className="reveal-block mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {JOURNEY_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.step} className="rounded-3xl bg-[#514054] p-7">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold tracking-widest text-[#eab957]">
                        STEP {item.step}
                      </span>
                      <Icon className="h-5 w-5 text-[#e7a3ac]" />
                    </div>
                    <h3 className="mt-6 font-editorial text-2xl text-white">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/75">{item.desc}</p>
                  </div>
                );
              })}
            </div>

            {/* Dual Customer & Rider CTA */}
            <div className="reveal-block mt-16 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="flex flex-col justify-between rounded-3xl bg-[#faf6f0] p-8 text-[#28232d] sm:p-10">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#e86d51]">
                    For Customers
                  </span>
                  <h3 className="mt-3 font-editorial text-3xl sm:text-4xl">
                    Ready to place your next meal?
                  </h3>
                  <p className="mt-3 text-sm text-[#5a5260]">
                    Create a customer account to order from live menus, save favourite kitchens, and track status transitions.
                  </p>
                </div>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/register"
                    className="rounded-full bg-[#28232d] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3d3545]"
                  >
                    Create Customer Account
                  </Link>
                  <Link
                    to="/login"
                    className="rounded-full border border-[#28232d]/20 px-6 py-3 text-sm font-semibold text-[#28232d] hover:bg-[#28232d]/5"
                  >
                    Sign In
                  </Link>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-3xl bg-[#28232d] p-8 text-[#faf6f0] sm:p-10">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#eab957]">
                    For Delivery Partners
                  </span>
                  <h3 className="mt-3 font-editorial text-3xl sm:text-4xl">
                    Join the rider fleet on the road.
                  </h3>
                  <p className="mt-3 text-sm text-[#faf6f0]/75">
                    Toggle your online availability, manage active pickup & dropoff milestones, and track tasks in a dedicated rider portal.
                  </p>
                </div>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    to="/rider/register"
                    className="rounded-full bg-[#e86d51] px-6 py-3 text-sm font-semibold text-white hover:bg-[#d85c40]"
                  >
                    Register as Rider
                  </Link>
                  <Link
                    to="/rider/login"
                    className="rounded-full border border-white/25 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
                  >
                    Rider Login
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
