import { CloudSun, Menu, Search } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";
import { useIsMobile } from "@/hooks/use-mobile";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, Flame, HeartPulse, Heart, Music, Palette, TramFront, Users, TrendingUp, Zap, CloudSun as CloudSunIcon, Moon, Sun, X,
} from "lucide-react";

function WeatherChip() {
  const [w, setW] = useState<WeatherSummary | null>(null);
  const nav = useNavigate();
  useEffect(() => {
    fetchBydgoszczWeather().then(d => { if (d) setW(toWeatherSummary(d)); }).catch(() => undefined);
  }, []);
  return (
    <button
      type="button"
      onClick={() => nav("/pogoda")}
      className="flex h-8 items-center gap-1.5 rounded-full bg-sky-500/12 px-3 text-[11px] font-bold text-sky-700 transition-all active:scale-95 dark:bg-sky-400/20 dark:text-sky-200"
    >
      <CloudSun className="h-3.5 w-3.5" />
      {w ? `${w.temp}°C` : "—"}
    </button>
  );
}

function useDarkMode() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));
  const toggle = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };
  return { isDark, toggle };
}

function GlobalMenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate();
  const { isDark, toggle: toggleDark } = useDarkMode();

  const sections = [
    {
      title: "Kategorie",
      items: [
        { href: "/miasto", label: "Miasto", color: "bg-blue-500", icon: Building2 },
        { href: "/rozrywka", label: "Rozrywka", color: "bg-rose-500", icon: Music },
        { href: "/kultura", label: "Kultura", color: "bg-amber-500", icon: Palette },
        { href: "/biznes", label: "Biznes", color: "bg-emerald-500", icon: TrendingUp },
        { href: "/gastronomia", label: "Gastronomia", color: "bg-orange-500", icon: Flame },
        { href: "/bydgoszczanie", label: "Bydgoszczanie", color: "bg-violet-500", icon: Users },
        { href: "/medyczna", label: "Medycyna", color: "bg-teal-500", icon: HeartPulse },
      ],
    },
    {
      title: "Usługi",
      items: [
        { href: "/aktualizacje", label: "Aktualizacje", color: "bg-yellow-500", icon: Zap },
        { href: "/pogoda", label: "Pogoda", color: "bg-sky-500", icon: CloudSunIcon },
        { href: "/rozklad", label: "Rozkład MZK", color: "bg-blue-600", icon: TramFront },
        { href: "/nekrolog", label: "Strefa Pamięci", color: "bg-slate-500", icon: Heart },
        { href: "/autor", label: "Autorzy", color: "bg-primary", icon: Users },
      ],
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            className="fixed right-0 top-0 bottom-0 z-[210] w-[82vw] max-w-[320px] flex flex-col bg-background shadow-2xl"
            style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border/20">
              <img
                src="/logo-love-bydgoszcz.png"
                alt="Love Bydgoszcz"
                className="h-8 w-auto object-contain"
                style={{ maxWidth: "140px" }}
              />
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-foreground/60 active:scale-90 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
              {sections.map(section => (
                <div key={section.title}>
                  <p className="mb-2 px-1 text-[10px] font-black uppercase tracking-[0.18em] text-foreground/35">
                    {section.title}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {section.items.map(item => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => { nav(item.href); onClose(); }}
                          className="flex items-center gap-2.5 rounded-[1rem] border border-border/30 bg-card px-3 py-2.5 text-left active:scale-[0.97] transition-transform duration-150"
                        >
                          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[0.6rem] ${item.color}`}>
                            <Icon className="h-3.5 w-3.5 text-white" />
                          </span>
                          <span className="text-[12px] font-bold text-foreground leading-tight">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="px-5 py-4 border-t border-border/20 space-y-3" style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}>
              <button
                type="button"
                onClick={toggleDark}
                className="flex w-full items-center justify-between rounded-[1rem] border border-border/30 bg-card px-4 py-3 active:scale-[0.98] transition-transform duration-150"
              >
                <div className="flex items-center gap-3">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-[0.6rem] ${isDark ? "bg-amber-500" : "bg-slate-700"}`}>
                    {isDark ? <Sun className="h-4 w-4 text-white" /> : <Moon className="h-4 w-4 text-white" />}
                  </span>
                  <span className="text-[13px] font-bold text-foreground">
                    {isDark ? "Tryb dzienny" : "Tryb nocny"}
                  </span>
                </div>
                <div className={`relative h-6 w-11 rounded-full transition-colors duration-300 ${isDark ? "bg-amber-500" : "bg-slate-300 dark:bg-slate-600"}`}>
                  <div className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${isDark ? "translate-x-5" : "translate-x-0.5"}`} />
                </div>
              </button>
              <p className="text-center text-[10px] font-medium text-foreground/30">Love Bydgoszcz · Portal miejski</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default function MobileGlobalTopBar() {
  const isMobile = useIsMobile();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Don't render on desktop, admin pages, or the home page (which has its own top bar)
  if (!isMobile) return null;
  if (location.pathname.startsWith("/panel")) return null;
  if (location.pathname === "/") return null; // Home page has its own top bar with menu

  const today = new Date();
  const dayName = today.toLocaleDateString("pl-PL", { weekday: "long" });
  const dateStr = today.toLocaleDateString("pl-PL", { day: "numeric", month: "long" });

  return (
    <>
      <GlobalMenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div
        className="sticky top-0 z-[120] bg-background/95 border-b border-border/20"
        style={{ backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}
      >
        {/* Logo row — centered */}
        <div className="flex items-center justify-center px-4 pt-3 pb-1">
          <Link to="/">
            <img
              src="/logo-love-bydgoszcz.png"
              alt="Love Bydgoszcz"
              className="h-10 w-auto object-contain block"
              style={{ maxWidth: "180px" }}
            />
          </Link>
        </div>
        {/* Bottom row: date left, weather+search+menu right */}
        <div className="flex items-center justify-between px-4 pb-2.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-semibold capitalize text-foreground/45">{dayName},</span>
            <span className="text-[10px] font-bold capitalize text-foreground/65">{dateStr}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <WeatherChip />
            <Link
              to="/szukaj"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border/50 bg-card/80 active:scale-90 transition"
            >
              <Search className="h-3.5 w-3.5 text-foreground/70" />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border/50 bg-card/80 active:scale-90 transition"
            >
              <Menu className="h-3.5 w-3.5 text-foreground/70" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
