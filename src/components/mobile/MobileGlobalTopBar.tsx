import { CloudSun, Menu, Search, ArrowUpRight, Clock3, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";
import { useIsMobile } from "@/hooks/use-mobile";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, Flame, HeartPulse, Heart, Music, Palette, TramFront, Users, TrendingUp, Zap, CloudSun as CloudSunIcon, Moon, Sun,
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

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    setHistory(JSON.parse(localStorage.getItem("searchHistory") || "[]"));
  }, [open]);

  const normalized = value.trim();
  const suggestions = useQuery(
    api.articles.search,
    open && normalized.length >= 2 ? { query: normalized } : "skip",
  );

  const saveHistory = (query: string) => {
    const next = [query, ...history.filter((item) => item !== query)].slice(0, 6);
    setHistory(next);
    localStorage.setItem("searchHistory", JSON.stringify(next));
  };

  const openResult = (slug?: string, id?: string) => {
    if (!slug && !id) return;
    navigate(`/${slug || id}`);
    onClose();
    setValue("");
  };

  const submitSearch = (query: string) => {
    const next = query.trim();
    if (!next) return;
    saveHistory(next);
    navigate(`/szukaj?q=${encodeURIComponent(next)}`);
    onClose();
    setValue("");
  };

  const removeHistoryItem = (item: string) => {
    const next = history.filter((entry) => entry !== item);
    setHistory(next);
    localStorage.setItem("searchHistory", JSON.stringify(next));
  };

  const items = useMemo(() => {
    if (normalized.length >= 2 && suggestions) {
      return suggestions.slice(0, 6).map((article) => ({
        key: article._id,
        title: article.title,
        subtitle: article.author || "Artykuł",
        onClick: () => openResult(article.slug, article._id),
      }));
    }

    return history.map((item) => ({
      key: item,
      title: item,
      subtitle: "Ostatnie wyszukiwanie",
      onClick: () => submitSearch(item),
    }));
  }, [history, normalized, suggestions]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[230] bg-background/70 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-0 z-[240] px-4 pt-[calc(env(safe-area-inset-top,0px)+0.85rem)]"
          >
            <div className="mx-auto max-w-md rounded-[1.9rem] border border-border/50 bg-background/95 p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.32)]">
              <div className="flex items-center gap-2 rounded-[1.35rem] border border-border/50 bg-card px-3">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  autoFocus
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") submitSearch(value);
                  }}
                  placeholder="Szukaj artykułów i tematów..."
                  className="h-12 flex-1 bg-transparent text-[14px] font-medium text-foreground outline-none placeholder:text-muted-foreground"
                />
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground active:scale-90"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between px-1">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">
                    {normalized.length >= 2 ? "Podpowiedzi" : "Ostatnie wyszukiwania"}
                  </p>
                  {normalized.length >= 2 ? (
                    <button
                      type="button"
                      onClick={() => submitSearch(value)}
                      className="text-[11px] font-bold text-primary"
                    >
                      Szukaj pełnie
                    </button>
                  ) : null}
                </div>

                <div className="overflow-hidden rounded-[1.35rem] border border-border/40 bg-card">
                  {items.length === 0 ? (
                    <div className="px-4 py-5 text-[12px] text-muted-foreground">
                      Zacznij wpisywać, aby zobaczyć podpowiedzi.
                    </div>
                  ) : (
                    items.map((item, index) => (
                      <div
                        key={item.key}
                        className={`flex items-center gap-3 px-4 py-3 ${index < items.length - 1 ? "border-b border-border/35" : ""}`}
                      >
                        <button
                          type="button"
                          onClick={item.onClick}
                          className="flex flex-1 items-center gap-3 text-left"
                        >
                          <span className="flex h-9 w-9 items-center justify-center rounded-[0.9rem] bg-primary/10">
                            {normalized.length >= 2 ? (
                              <ArrowUpRight className="h-4 w-4 text-primary" />
                            ) : (
                              <Clock3 className="h-4 w-4 text-primary" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-bold text-foreground">{item.title}</span>
                            <span className="block truncate text-[11px] text-muted-foreground">{item.subtitle}</span>
                          </span>
                        </button>

                        {normalized.length < 2 ? (
                          <button
                            type="button"
                            onClick={() => removeHistoryItem(item.title)}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground active:scale-90"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        ) : null}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function GlobalMenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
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
  const [searchOpen, setSearchOpen] = useState(false);

  if (!isMobile) return null;
  if (location.pathname.startsWith("/panel")) return null;
  if (location.pathname.startsWith("/rolka")) return null;

  const today = new Date();
  const dayName = today.toLocaleDateString("pl-PL", { weekday: "long" });
  const dateStr = today.toLocaleDateString("pl-PL", { day: "numeric", month: "long" });

  return (
    <>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <GlobalMenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div
        className="fixed inset-x-0 top-0 z-[180] border-b border-border/20 bg-background/78 shadow-[0_12px_40px_-24px_rgba(0,0,0,0.35)] supports-[backdrop-filter]:bg-background/62"
        style={{ backdropFilter: "blur(22px)", WebkitBackdropFilter: "blur(22px)" }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,hsl(var(--background)/0.92),hsl(var(--background)/0.72))]" />
        <div className="pointer-events-none absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        <div className="relative flex items-center justify-between px-4 py-2.5">
          <Link to="/" className="flex items-center">
            <img
              src="/logo-love-bydgoszcz.png"
              alt="Love Bydgoszcz"
              className="h-11 w-auto object-contain block"
              style={{ maxWidth: "190px" }}
            />
          </Link>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-semibold capitalize text-foreground/45">{dayName},</span>
              <span className="text-[10px] font-bold capitalize text-foreground/65">{dateStr}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <WeatherChip />
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border/50 bg-card/80 active:scale-90 transition"
              >
                <Search className="h-3.5 w-3.5 text-foreground/70" />
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border/50 bg-card/80 active:scale-90 transition"
              >
                <Menu className="h-3.5 w-3.5 text-foreground/70" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}