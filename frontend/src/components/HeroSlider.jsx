import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ArrowLeft, ArrowRight, ChevronDown, Sparkles } from "lucide-react";

const SCENES = [
  {
    id: "comfort",
    tab: "Comfort Food",
    title: "Good food deserves a beautiful journey.",
    subtitle: "Warm bowls, artisan crusts, and slow-cooked classics from kitchens across your neighbourhood.",
    bg: "#E86D51",
    accent: "#FAF6F0",
    pill: "Signature Warmth",
    dishTitle: "Wood-Fired & Slow-Simmered",
    plateBg: "#F7B5A5",
  },
  {
    id: "street",
    tab: "Street Food",
    title: "Bold spices, crisp textures, zero compromise.",
    subtitle: "Discover restaurants, explore flavours and bring your favourite meals closer.",
    bg: "#EAB957",
    accent: "#28232D",
    pill: "Market Favourites",
    dishTitle: "Charred Skewers & Chutneys",
    plateBg: "#F6D992",
  },
  {
    id: "fresh",
    tab: "Fresh & Healthy",
    title: "Crisp greens, bright citrus, crafted daily.",
    subtitle: "Vibrant seasonal plates prepared fresh to order by independent local kitchens.",
    bg: "#91A987",
    accent: "#FAF6F0",
    pill: "Garden Harvest",
    dishTitle: "Seasonal Greens & Grains",
    plateBg: "#C1D3B9",
  },
  {
    id: "desserts",
    tab: "Desserts",
    title: "Sweet finales folded with craft and care.",
    subtitle: "Silky tarts, spiced pastries, and late-night indulgences delivered straight to your door.",
    bg: "#A58DBB",
    accent: "#FAF6F0",
    pill: "Patisserie Craft",
    dishTitle: "Layered Tarts & Cocoa",
    plateBg: "#CBBAD9",
  },
];

export function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const stageRef = useRef(null);
  const contentRef = useRef(null);
  const visualRef = useRef(null);
  const touchStartX = useRef(null);

  const goTo = useCallback((nextIdx) => {
    const normalized = ((nextIdx % SCENES.length) + SCENES.length) % SCENES.length;
    setIndex(normalized);
  }, []);

  const pauseAutoplay = () => setPaused(true);

  useEffect(() => {
    if (paused) {
      const resume = setTimeout(() => setPaused(false), 7000);
      return () => clearTimeout(resume);
    }
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SCENES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") {
        pauseAutoplay();
        goTo(index + 1);
      } else if (e.key === "ArrowLeft") {
        pauseAutoplay();
        goTo(index - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, goTo]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !contentRef.current || !visualRef.current) return;

    const tl = gsap.timeline();
    tl.fromTo(
      contentRef.current,
      { y: 26, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.65, ease: "power3.out" }
    ).fromTo(
      visualRef.current,
      { scale: 0.92, x: 36, opacity: 0 },
      { scale: 1, x: 0, opacity: 1, duration: 0.75, ease: "expo.out" },
      "-=0.45"
    );
  }, [index]);

  const scene = SCENES[index];

  return (
    <section
      ref={stageRef}
      onPointerDown={(e) => {
        touchStartX.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 45) {
          pauseAutoplay();
          goTo(dx < 0 ? index + 1 : index - 1);
        }
      }}
      style={{ backgroundColor: scene.bg }}
      className="relative flex min-h-screen flex-col justify-between overflow-hidden pt-24 pb-10 text-white transition-colors duration-700 select-none"
    >
      {/* Category Tabs */}
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 sm:gap-5 border-b border-white/20 pb-4">
          {SCENES.map((s, i) => {
            const active = i === index;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  pauseAutoplay();
                  goTo(i);
                }}
                className={`relative px-3 py-1.5 text-xs sm:text-sm font-semibold tracking-wide transition-opacity cursor-pointer ${
                  active ? "opacity-100" : "opacity-60 hover:opacity-90"
                }`}
              >
                <span className="mr-1.5 opacity-60">0{i + 1}</span>
                {s.tab}
                {active && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-white" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Editorial Stage */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div ref={contentRef} className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold uppercase tracking-widest backdrop-blur-xs">
            <Sparkles className="h-3.5 w-3.5" />
            {scene.pill}
          </span>

          <h1 className="mt-6 font-editorial text-4xl leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
            {scene.title}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">
            {scene.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#28232d] px-7 py-3.5 text-sm font-semibold text-[#faf6f0] shadow-lg transition-transform hover:-translate-y-0.5"
            >
              Explore Restaurants <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/rider/login"
              className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              Deliver with us
            </Link>
          </div>
        </div>

        {/* Layered Dish Composition */}
        <div ref={visualRef} className="relative flex items-center justify-center lg:col-span-5">
          <div className="relative flex h-72 w-72 items-center justify-center sm:h-96 sm:w-96">
            <div
              className="absolute inset-4 rounded-full shadow-2xl transition-colors duration-700"
              style={{ backgroundColor: scene.plateBg }}
            />
            <div className="relative z-10 flex h-56 w-56 flex-col items-center justify-center rounded-full bg-[#faf6f0] p-6 text-center text-[#28232d] shadow-xl sm:h-72 sm:w-72">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#e86d51]">
                {scene.tab}
              </span>
              <p className="mt-2 font-editorial text-2xl sm:text-3xl leading-tight">
                {scene.dishTitle}
              </p>
              <span className="mt-3 text-xs font-medium text-[#5a5260]">
                Live kitchens on API :5002
              </span>
            </div>

            {/* Floating Depth Accents */}
            <div className="absolute -top-2 right-6 rounded-2xl bg-[#28232d] px-4 py-2 text-xs font-semibold text-[#faf6f0] shadow-lg">
              {scene.tab}
            </div>
            <div className="absolute bottom-4 left-0 rounded-2xl bg-white px-4 py-2 text-xs font-bold text-[#28232d] shadow-md">
              Freshly Prepared
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Previous food category"
            onClick={() => {
              pauseAutoplay();
              goTo(index - 1);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 hover:bg-white/25 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next food category"
            onClick={() => {
              pauseAutoplay();
              goTo(index + 1);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-white/10 hover:bg-white/25 transition-colors cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <a
          href="#discover-section"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/85 hover:text-white"
        >
          Scroll to discover <ChevronDown className="h-4 w-4 animate-bounce" />
        </a>
      </div>
    </section>
  );
}
