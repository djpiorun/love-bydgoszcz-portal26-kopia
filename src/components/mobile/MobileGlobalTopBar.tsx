import { CloudSun, Search, ArrowUpRight, Clock3, X, Menu, Sun, Moon, ChevronRight } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";
import { useIsMobile } from "@/hooks/use-mobile";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, Flame, HeartPulse, Heart, Music, Palette, TramFront, Users, TrendingUp, Zap, CloudSun as CloudSunIcon, Bell, Home, Grid3X3,
} from "lucide-react";

function WeatherChip() {
  const [w, setW] = useState<WeatherSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const nav = useNavigate();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchBydgoszczWeather()
      .then(d => { if (!cancelled && d) setW(toWeatherSummary(d)); })
      .catch(() => undefined)
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <button
      type="button"
      onClick={() => nav("/pogoda")}
      className="flex h-8 items-center gap-1.5 rounded-full bg-sky-500/12 px-3 text-[11px] font-bold text-sky-700 transition-all active:scale-95 dark:bg-sky-400/20 dark:text-sky-200"
    >
      <CloudSun className="h-3.5 w-3.5 shrink-0" />
      {loading ? (
        <span className="h-3 w-8 animate-pulse rounded bg-sky-400/30" />
      ) : w ? (
        `${w.temp}°C`
      ) : (
        "—"
      )}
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
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", next ? "#1a1a2e" : "#fafafa");
  };
  return { isDark, toggle };
}

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);

  useEffect(() => {
    if (!open) { setValue(""); return; }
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
        isHistory: false,
      }));
    }
    return history.map((item) => ({
      key: item,
      title: item,
      subtitle: "Ostatnie wyszukiwanie",
      onClick: () => submitSearch(item),
      isHistory: true,
    }));
  }, [history, normalized, suggestions]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop — z-[170] so top bar (z-[180]) and bottom nav (z-[180]) stay above */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-x-0 z-[170] bg-background/80 backdrop-blur-lg"
            style={{ top: 0, bottom: 0 }}
          />
          {/* Search panel — z-[175], below top bar and bottom nav (both z-[180]) */}
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 z-[175] px-4"
            style={{ top: "calc(env(safe-area-inset-top, 0px) + 4.5rem)" }}
          >
            <div className="mx-auto max-w-md rounded-[1.9rem] border border-border/40 bg-background/98 p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.32)] backdrop-blur-xl">
              {/* Input row */}
              <div className="flex items-center gap-2.5 rounded-[1.35rem] border border-border/50 bg-card px-3.5">
                <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                <input
                  autoFocus
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") submitSearch(value); }}
                  placeholder="Szukaj artykułów i tematów..."
                  className="h-12 flex-1 bg-transparent text-[14px] font-medium text-foreground outline-none placeholder:text-muted-foreground/60"
                />
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground active:scale-90"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {items.length > 0 && (
                <div className="mt-3 overflow-hidden rounded-[1.35rem] border border-border/35 bg-card">
                  {items.map((item, index) => (
                    <div
                      key={item.key}
                      className={`flex items-center gap-3 px-4 py-3 ${index < items.length - 1 ? "border-b border-border/25" : ""}`}
                    >
                      <button type="button" onClick={item.onClick} className="flex flex-1 items-center gap-3 text-left">
                        <span className="flex h-9 w-9 items-center justify-center rounded-[0.9rem] bg-primary/10">
                          {!item.isHistory ? <ArrowUpRight className="h-4 w-4 text-primary" /> : <Clock3 className="h-4 w-4 text-primary" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-bold text-foreground">{item.title}</span>
                          <span className="block truncate text-[11px] text-muted-foreground">{item.subtitle}</span>
                        </span>
                      </button>
                      {item.isHistory && (
                        <button type="button" onClick={() => removeHistoryItem(item.title)} className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground/50 active:scale-90">
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {normalized.length >= 2 && (
                <button
                  type="button"
                  onClick={() => submitSearch(value)}
                  className="mt-2.5 w-full rounded-[1.1rem] bg-primary py-2.5 text-[13px] font-black text-primary-foreground active:scale-[0.98] transition-transform duration-150"
                >
                  Szukaj: „{normalized}"
                </button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Full-screen Menu Overlay ─────────────────────────────────────────────────

export function GlobalMenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate();
  const { isDark, toggle: toggleDark } = useDarkMode();

  const categories = [
    { href: "/miasto",        label: "Miasto",        icon: Building2,  color: "#2563eb" },
    { href: "/rozrywka",      label: "Rozrywka",      icon: Music,       color: "#e11d48" },
    { href: "/kultura",       label: "Kultura",       icon: Palette,     color: "#d97706" },
    { href: "/biznes",        label: "Biznes",        icon: TrendingUp,  color: "#059669" },
    { href: "/gastronomia",   label: "Gastronomia",   icon: Flame,       color: "#ea580c" },
    { href: "/bydgoszczanie", label: "Bydgoszczanie", icon: Users,       color: "#7c3aed" },
    { href: "/medyczna",      label: "Medycyna",      icon: HeartPulse,  color: "#0d9488" },
  ];

  const services = [
    { href: "/aktualizacje", label: "Aktualizacje",   icon: Zap,         color: "#f59e0b" },
    { href: "/pogoda",       label: "Pogoda",         icon: CloudSunIcon, color: "#0ea5e9" },
    { href: "/rozklad-jazdy",      label: "Rozkład MZK",    icon: TramFront,   color: "#3b82f6" },
    { href: "/nekrolog",     label: "Strefa Pamięci", icon: Heart,       color: "#64748b" },
    { href: "/autor",        label: "Autorzy",        icon: Users,       color: "#8b5cf6" },
  ];

  const go = (href: string) => { nav(href); onClose(); };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm"
          />

          {/* Full-width bottom sheet sliding up */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-[210] flex flex-col overflow-hidden rounded-t-[2rem]"
            style={{
              maxHeight: "88vh",
              background: "hsl(var(--background))",
              boxShadow: "0 -24px 80px -20px rgba(0,0,0,0.35)",
              paddingBottom: "env(safe-area-inset-bottom, 0px)",
            }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1 shrink-0">
              <div className="h-1 w-10 rounded-full bg-border/60" />
            </div>

            {/* Header row */}
            <div className="flex items-center justify-between px-5 pt-2 pb-3 shrink-0">
              <div>
                <p className="text-[18px] font-black text-foreground leading-tight">Menu</p>
                <p className="text-[11px] font-medium text-muted-foreground">Love Bydgoszcz</p>
              </div>
              <div className="flex items-center gap-2">
                {/* Day/Night toggle — simple pill button */}
                <motion.button
                  type="button"
                  onClick={toggleDark}
                  whileTap={{ scale: 0.92 }}
                  className="flex items-center gap-2 rounded-full border border-border/50 bg-card px-3 py-2 shadow-sm active:scale-95 transition-all"
                >
                  <motion.div
                    key={isDark ? "sun" : "moon"}
                    initial={{ rotate: -20, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25 }}
                  >
                    {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-500" />}
                  </motion.div>
                  <span className="text-[12px] font-bold text-foreground/70">
                    {isDark ? "Dzień" : "Noc"}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  onClick={onClose}
                  whileTap={{ scale: 0.88 }}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-foreground/60"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>
            </div>

            <div className="mx-5 h-px bg-border/25 shrink-0" />

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {/* Categories grid */}
              <div>
                <p className="mb-3 text-[10px] font-black uppercase tracking-[0.22em] text-foreground/30">Kategorie</p>
                <div className="grid grid-cols-4 gap-2">
                  {categories.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <motion.button
                        key={item.href}
                        type="button"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
                        onClick={() => go(item.href)}
                        className="flex flex-col items-center gap-1.5 rounded-[1rem] p-2.5 active:scale-[0.93] transition-transform duration-150"
                        style={{ background: `${item.color}12`, border: `1px solid ${item.color}22` }}
                      >
                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-[0.65rem] shadow-sm"
                          style={{ background: item.color }}
                        >
                          <Icon className="h-4 w-4 text-white" />
                        </span>
                        <span className="text-[9px] font-bold text-foreground/70 text-center leading-tight">{item.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Services list */}
              <div>
                <p className="mb-3 text-[10px] font-black uppercase tracking-[0.22em] text-foreground/30">Usługi</p>
                <div className="grid grid-cols-2 gap-2">
                  {services.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <motion.button
                        key={item.href}
                        type="button"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: 0.22 + i * 0.03, ease: [0.22, 1, 0.36, 1] }}
                        onClick={() => go(item.href)}
                        className="flex items-center gap-2.5 rounded-[1rem] border border-border/25 bg-card/80 px-3 py-2.5 text-left active:scale-[0.97] transition-transform duration-150"
                      >
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.6rem] shadow-sm"
                          style={{ background: item.color }}
                        >
                          <Icon className="h-3.5 w-3.5 text-white" />
                        </span>
                        <span className="text-[12px] font-bold text-foreground/80 leading-tight">{item.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Home shortcut */}
              <motion.button
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.4 }}
                onClick={() => go("/")}
                className="flex w-full items-center justify-between rounded-[1.1rem] border border-border/25 bg-card/60 px-4 py-3 active:scale-[0.98] transition-transform duration-150"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[0.6rem] bg-primary/10">
                    <Home className="h-4 w-4 text-primary" />
                  </span>
                  <span className="text-[13px] font-bold text-foreground/80">Strona główna</span>
                </div>
                <ChevronRight className="h-4 w-4 text-foreground/30" />
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Top Bar ──────────────────────────────────────────────────────────────────

export default function MobileGlobalTopBar() {
  const isMobile = useIsMobile();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  if (!isMobile) return null;

  return (
    <>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <GlobalMenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* Top bar — z-[180] so it stays above search overlay (z-[175]) */}
      <div
        className="fixed inset-x-0 top-0 z-[180] border-b border-border/30 bg-background/92 backdrop-blur-xl"
      >
        <div
          className="relative flex items-center justify-between px-4 py-2"
          style={{ paddingTop: "calc(0.5rem + env(safe-area-inset-top, 0px))" }}
        >
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img
              src="/logo-love-bydgoszcz.png"
              alt="Love Bydgoszcz"
              className="h-10 w-auto object-contain block"
              style={{ maxWidth: "180px" }}
              onError={e => {
                const img = e.target as HTMLImageElement;
                img.src = "/logo.png";
                img.onerror = () => { img.style.display = "none"; };
              }}
            />
          </Link>

          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-semibold capitalize text-foreground/40">{new Date().toLocaleDateString("pl-PL", { weekday: "long" }).split(",")[0]},</span>
              <span className="text-[10px] font-bold capitalize text-foreground/60">{new Date().toLocaleDateString("pl-PL", { day: "numeric", month: "long" })}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <WeatherChip />
              {/* Search button */}
              <button
                type="button"
                onClick={() => setSearchOpen(v => !v)}
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-150 active:scale-90 ${searchOpen ? "border-primary/50 bg-primary/10 text-primary" : "border-border/45 bg-card/80 text-foreground/65"}`}
              >
                <Search className="h-3.5 w-3.5" />
              </button>
              {/* Menu button */}
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border/45 bg-card/80 active:scale-90 transition-transform duration-150"
                aria-label="Menu"
              >
                <Menu className="h-3.5 w-3.5 text-foreground/65" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}