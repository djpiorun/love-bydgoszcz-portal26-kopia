import { CloudSun, Search, ArrowUpRight, Clock3, X, Menu, Sun, Moon, ChevronRight, Home } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";
import { useIsMobile } from "@/hooks/use-mobile";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, Flame, HeartPulse, Heart, Music, Palette, TramFront, Users, TrendingUp, Zap, CloudSun as CloudSunIcon,
} from "lucide-react";

// ─── Weather Chip ─────────────────────────────────────────────────────────────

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
      className="flex h-7 items-center gap-1 rounded-full bg-sky-500/10 px-2.5 text-[11px] font-bold text-sky-600 transition-all active:scale-95 dark:bg-sky-400/15 dark:text-sky-300"
    >
      <CloudSun className="h-3 w-3 shrink-0" />
      {loading ? (
        <span className="h-2.5 w-7 animate-pulse rounded bg-sky-400/25" />
      ) : w ? (
        `${w.temp}°C`
      ) : (
        "—"
      )}
    </button>
  );
}

// ─── Dark Mode Hook ───────────────────────────────────────────────────────────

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

// ─── Search Overlay ───────────────────────────────────────────────────────────
// z-[172] — sits ABOVE backdrop (z-[170]) but BELOW top bar (z-[180]) and bottom nav (z-[180])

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
          {/* Backdrop — z-[170], below top bar z-[180] and bottom nav z-[180] */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[170]"
            style={{
              background: "linear-gradient(180deg, hsl(var(--background)/0.6) 0%, hsl(var(--background)/0.85) 100%)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
            }}
          />
          {/* Search panel — z-[172], below top bar z-[180] */}
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 z-[172] px-4"
            style={{ top: "calc(env(safe-area-inset-top, 0px) + 4.2rem)" }}
          >
            <div
              className="mx-auto max-w-md rounded-[1.75rem] p-3"
              style={{
                background: "hsl(var(--background)/0.97)",
                border: "1px solid hsl(var(--border)/0.35)",
                boxShadow: "0 20px 60px -20px rgba(0,0,0,0.28), 0 0 0 1px hsl(var(--border)/0.1)",
                backdropFilter: "blur(24px)",
              }}
            >
              {/* Input */}
              <div
                className="flex items-center gap-2.5 rounded-[1.25rem] px-3.5"
                style={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border)/0.45)",
                  boxShadow: "inset 0 1px 3px rgba(0,0,0,0.04)",
                }}
              >
                <Search className="h-4 w-4 shrink-0 text-muted-foreground/60" />
                <input
                  autoFocus
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") submitSearch(value); }}
                  placeholder="Szukaj artykułów i tematów..."
                  className="h-12 flex-1 bg-transparent text-[14px] font-medium text-foreground outline-none placeholder:text-muted-foreground/50"
                />
                {value && (
                  <button
                    type="button"
                    onClick={() => setValue("")}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-muted/80 text-muted-foreground active:scale-90 transition-transform"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Results */}
              {items.length > 0 && (
                <div
                  className="mt-2.5 overflow-hidden rounded-[1.25rem]"
                  style={{ border: "1px solid hsl(var(--border)/0.3)", background: "hsl(var(--card))" }}
                >
                  {items.map((item, index) => (
                    <div
                      key={item.key}
                      className={`flex items-center gap-3 px-4 py-2.5 ${index < items.length - 1 ? "border-b border-border/20" : ""}`}
                    >
                      <button type="button" onClick={item.onClick} className="flex flex-1 items-center gap-3 text-left">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.75rem] bg-primary/8">
                          {!item.isHistory ? <ArrowUpRight className="h-3.5 w-3.5 text-primary" /> : <Clock3 className="h-3.5 w-3.5 text-primary/70" />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-bold text-foreground">{item.title}</span>
                          <span className="block truncate text-[10px] text-muted-foreground/70">{item.subtitle}</span>
                        </span>
                      </button>
                      {item.isHistory && (
                        <button type="button" onClick={() => removeHistoryItem(item.title)} className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground/40 active:scale-90">
                          <X className="h-3.5 w-3.5" />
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
                  className="mt-2 w-full rounded-[1.1rem] bg-primary py-2.5 text-[13px] font-black text-primary-foreground active:scale-[0.98] transition-transform duration-150 shadow-[0_4px_16px_-4px_hsl(var(--primary)/0.4)]"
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
    { href: "/miasto",        label: "Miasto",        icon: Building2,  color: "#2563eb", bg: "rgba(37,99,235,0.1)" },
    { href: "/rozrywka",      label: "Rozrywka",      icon: Music,       color: "#e11d48", bg: "rgba(225,29,72,0.1)" },
    { href: "/kultura",       label: "Kultura",       icon: Palette,     color: "#d97706", bg: "rgba(217,119,6,0.1)" },
    { href: "/biznes",        label: "Biznes",        icon: TrendingUp,  color: "#059669", bg: "rgba(5,150,105,0.1)" },
    { href: "/gastronomia",   label: "Gastronomia",   icon: Flame,       color: "#ea580c", bg: "rgba(234,88,12,0.1)" },
    { href: "/bydgoszczanie", label: "Bydgoszczanie", icon: Users,       color: "#7c3aed", bg: "rgba(124,58,237,0.1)" },
    { href: "/medyczna",      label: "Medycyna",      icon: HeartPulse,  color: "#0d9488", bg: "rgba(13,148,136,0.1)" },
  ];

  const services = [
    { href: "/aktualizacje",  label: "Aktualizacje",   sublabel: "Na żywo",      icon: Zap,         color: "#f59e0b" },
    { href: "/pogoda",        label: "Pogoda",         sublabel: "Bydgoszcz",    icon: CloudSunIcon, color: "#0ea5e9" },
    { href: "/rozklad-jazdy", label: "Rozkład MZK",    sublabel: "Komunikacja",  icon: TramFront,   color: "#3b82f6" },
    { href: "/nekrolog",      label: "Strefa Pamięci", sublabel: "Nekrologi",    icon: Heart,       color: "#64748b" },
    { href: "/autor",         label: "Autorzy",        sublabel: "Redakcja",     icon: Users,       color: "#8b5cf6" },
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
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 z-[200]"
            style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
          />

          {/* Full-screen panel — slides up from bottom */}
          <motion.div
            initial={{ y: "100%", opacity: 0.7 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.7 }}
            transition={{ type: "spring", damping: 30, stiffness: 280 }}
            className="fixed inset-x-0 bottom-0 z-[210] flex flex-col overflow-hidden"
            style={{
              maxHeight: "90vh",
              borderRadius: "1.75rem 1.75rem 0 0",
              background: "hsl(var(--background))",
              boxShadow: "0 -32px 80px -16px rgba(0,0,0,0.4), 0 -1px 0 0 hsl(var(--border)/0.15)",
              paddingBottom: "env(safe-area-inset-bottom, 0px)",
            }}
          >
            {/* Decorative top gradient */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-32 z-0"
              style={{ background: "linear-gradient(180deg, hsl(var(--primary)/0.04) 0%, transparent 100%)" }}
            />

            {/* Drag handle */}
            <div className="relative z-10 flex justify-center pt-3 pb-1 shrink-0">
              <div className="h-1 w-9 rounded-full bg-border/50" />
            </div>

            {/* Header */}
            <div className="relative z-10 flex items-center justify-between px-5 pt-2 pb-4 shrink-0">
              <div className="flex items-center gap-3">
                <img
                  src="/logo-love-bydgoszcz.png"
                  alt="Love Bydgoszcz"
                  className="h-8 w-auto object-contain"
                  onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
              </div>
              <div className="flex items-center gap-2">
                {/* Day/Night toggle — compact pill */}
                <motion.button
                  type="button"
                  onClick={toggleDark}
                  whileTap={{ scale: 0.92 }}
                  className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all active:scale-95"
                  style={{
                    background: isDark ? "rgba(251,191,36,0.12)" : "rgba(100,116,139,0.1)",
                    border: isDark ? "1px solid rgba(251,191,36,0.25)" : "1px solid rgba(100,116,139,0.2)",
                    color: isDark ? "#fbbf24" : "#64748b",
                  }}
                >
                  <motion.div
                    key={isDark ? "sun" : "moon"}
                    initial={{ rotate: -20, opacity: 0, scale: 0.7 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    transition={{ duration: 0.22 }}
                  >
                    {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                  </motion.div>
                  {isDark ? "Dzień" : "Noc"}
                </motion.button>

                <motion.button
                  type="button"
                  onClick={onClose}
                  whileTap={{ scale: 0.88, rotate: 90 }}
                  transition={{ duration: 0.18 }}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-muted/70 text-foreground/55"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>
            </div>

            <div className="mx-5 h-px bg-border/20 shrink-0" />

            {/* Scrollable content */}
            <div className="relative z-10 flex-1 overflow-y-auto px-5 py-4 space-y-5">

              {/* Categories — 4-col icon grid */}
              <div>
                <p className="mb-3 text-[9.5px] font-black uppercase tracking-[0.24em] text-foreground/30">Kategorie</p>
                <div className="grid grid-cols-4 gap-2">
                  {categories.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <motion.button
                        key={item.href}
                        type="button"
                        initial={{ opacity: 0, y: 10, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.2, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
                        onClick={() => go(item.href)}
                        className="flex flex-col items-center gap-1.5 rounded-[0.9rem] p-2.5 active:scale-[0.92] transition-transform duration-150"
                        style={{ background: item.bg, border: `1px solid ${item.color}20` }}
                      >
                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-[0.6rem] shadow-sm"
                          style={{ background: item.color }}
                        >
                          <Icon className="h-4 w-4 text-white" />
                        </span>
                        <span className="text-[9px] font-bold text-foreground/65 text-center leading-tight">{item.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Services — 2-col list */}
              <div>
                <p className="mb-3 text-[9.5px] font-black uppercase tracking-[0.24em] text-foreground/30">Usługi</p>
                <div className="grid grid-cols-2 gap-2">
                  {services.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <motion.button
                        key={item.href}
                        type="button"
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.2, delay: 0.22 + i * 0.03, ease: [0.22, 1, 0.36, 1] }}
                        onClick={() => go(item.href)}
                        className="flex items-center gap-2.5 rounded-[0.9rem] px-3 py-2.5 text-left active:scale-[0.97] transition-transform duration-150"
                        style={{
                          background: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border)/0.25)",
                        }}
                      >
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.55rem] shadow-sm"
                          style={{ background: item.color }}
                        >
                          <Icon className="h-3.5 w-3.5 text-white" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11.5px] font-bold text-foreground/80 leading-tight truncate">{item.label}</p>
                          <p className="text-[9px] font-medium text-muted-foreground/60 truncate">{item.sublabel}</p>
                        </div>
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
                transition={{ duration: 0.2, delay: 0.42 }}
                onClick={() => go("/")}
                className="flex w-full items-center justify-between rounded-[0.9rem] px-4 py-3 active:scale-[0.98] transition-transform duration-150"
                style={{
                  background: "hsl(var(--card)/0.6)",
                  border: "1px solid hsl(var(--border)/0.2)",
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[0.55rem] bg-primary/10">
                    <Home className="h-4 w-4 text-primary" />
                  </span>
                  <span className="text-[13px] font-bold text-foreground/75">Strona główna</span>
                </div>
                <ChevronRight className="h-4 w-4 text-foreground/25" />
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

      {/* Top bar — z-[180], stays above search overlay (z-[172]) */}
      <div
        className="fixed inset-x-0 top-0 z-[180]"
        style={{
          background: "hsl(var(--background)/0.92)",
          borderBottom: "1px solid hsl(var(--border)/0.25)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        }}
      >
        <div
          className="flex items-center justify-between px-4 py-2"
          style={{ paddingTop: "calc(0.5rem + env(safe-area-inset-top, 0px))" }}
        >
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img
              src="/logo-love-bydgoszcz.png"
              alt="Love Bydgoszcz"
              className="h-9 w-auto object-contain block"
              style={{ maxWidth: "160px" }}
              onError={e => {
                const img = e.target as HTMLImageElement;
                img.src = "/logo.png";
                img.onerror = () => { img.style.display = "none"; };
              }}
            />
          </Link>

          <div className="flex items-center gap-1.5">
            <WeatherChip />
            {/* Search button */}
            <button
              type="button"
              onClick={() => setSearchOpen(v => !v)}
              className={`flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-150 active:scale-90 ${
                searchOpen
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border/40 bg-card/70 text-foreground/60"
              }`}
            >
              <Search className="h-3.5 w-3.5" />
            </button>
            {/* Menu button */}
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-border/40 bg-card/70 text-foreground/60 active:scale-90 transition-transform duration-150"
              aria-label="Menu"
            >
              <Menu className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}