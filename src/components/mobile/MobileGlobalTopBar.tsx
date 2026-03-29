import { CloudSun, Search, ArrowUpRight, Clock3, X, Menu } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";
import { useIsMobile } from "@/hooks/use-mobile";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, Flame, HeartPulse, Heart, Music, Palette, TramFront, Users, TrendingUp, Zap, CloudSun as CloudSunIcon, Moon, Sun, Bell, User, Home, Grid3X3, ChevronRight,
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
          {/* Backdrop — z-index below nav bars so they stay visible */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[170] bg-background/75 backdrop-blur-xl"
          />
          {/* Search panel — appears below top bar */}
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 z-[175] px-4"
            style={{ top: "calc(env(safe-area-inset-top, 0px) + 4.5rem)" }}
          >
            <div className="mx-auto max-w-md rounded-[1.9rem] border border-border/40 bg-background/98 p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.32)]">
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
    { href: "/miasto",        label: "Miasto",        sublabel: "Aktualności",    from: "#2563eb", to: "#0891b2", icon: Building2 },
    { href: "/rozrywka",      label: "Rozrywka",      sublabel: "Kultura i czas", from: "#e11d48", to: "#db2777", icon: Music },
    { href: "/kultura",       label: "Kultura",       sublabel: "Sztuka i życie", from: "#d97706", to: "#ea580c", icon: Palette },
    { href: "/biznes",        label: "Biznes",        sublabel: "Gospodarka",     from: "#059669", to: "#0d9488", icon: TrendingUp },
    { href: "/gastronomia",   label: "Gastronomia",   sublabel: "Jedzenie",       from: "#ea580c", to: "#dc2626", icon: Flame },
    { href: "/bydgoszczanie", label: "Bydgoszczanie", sublabel: "Ludzie",         from: "#7c3aed", to: "#9333ea", icon: Users },
    { href: "/medyczna",      label: "Medycyna",      sublabel: "Zdrowie",        from: "#0d9488", to: "#0891b2", icon: HeartPulse },
  ];

  const services = [
    { href: "/aktualizacje", label: "Aktualizacje",   sublabel: "Na żywo",       from: "#f59e0b", to: "#ea580c", icon: Zap },
    { href: "/pogoda",       label: "Pogoda",         sublabel: "Bydgoszcz",     from: "#0ea5e9", to: "#0891b2", icon: CloudSunIcon },
    { href: "/rozklad",      label: "Rozkład MZK",    sublabel: "Komunikacja",   from: "#3b82f6", to: "#2563eb", icon: TramFront },
    { href: "/nekrolog",     label: "Strefa Pamięci", sublabel: "Nekrologi",     from: "#64748b", to: "#475569", icon: Heart },
    { href: "/autor",        label: "Autorzy",        sublabel: "Redakcja",      from: "#8b5cf6", to: "#7c3aed", icon: Users },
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
            className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-md"
          />

          {/* Full-screen panel sliding from right */}
          <motion.div
            initial={{ x: "100%", opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.6 }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="fixed right-0 top-0 bottom-0 z-[210] flex flex-col overflow-hidden"
            style={{
              width: "88vw",
              maxWidth: "360px",
              paddingTop: "env(safe-area-inset-top, 0px)",
              background: "hsl(var(--background))",
              boxShadow: "-24px 0 80px -20px rgba(0,0,0,0.4)",
            }}
          >
            {/* Decorative top gradient */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[linear-gradient(180deg,hsl(var(--primary)/0.06),transparent)] z-0" />

            {/* Header */}
            <div className="relative z-10 flex items-center justify-between px-5 pt-5 pb-3 shrink-0">
              <img
                src="/assets/logo-lovebydgoszcz.png"
                alt="Love Bydgoszcz"
                className="h-9 w-auto object-contain"
                style={{ maxWidth: "150px" }}
                onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
              <motion.button
                type="button"
                onClick={onClose}
                whileTap={{ scale: 0.88, rotate: 90 }}
                transition={{ duration: 0.2 }}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-muted/80 text-foreground/60"
              >
                <X className="h-4 w-4" />
              </motion.button>
            </div>

            {/* Day/Night toggle */}
            <div className="relative z-10 px-4 pb-3 shrink-0">
              <motion.button
                type="button"
                onClick={toggleDark}
                whileTap={{ scale: 0.97 }}
                className="relative flex w-full items-center justify-between overflow-hidden rounded-[1.35rem] p-4"
                style={{
                  background: isDark
                    ? "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)"
                    : "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
                  border: isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid rgba(251,191,36,0.35)",
                  boxShadow: isDark ? "0 8px 24px -8px rgba(0,0,0,0.4)" : "0 8px 24px -8px rgba(251,191,36,0.25)",
                }}
              >
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.08)_0%,transparent_50%)] pointer-events-none" />
                <div className="flex items-center gap-3 relative z-10">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-[0.8rem] shadow-sm"
                    style={{
                      background: isDark
                        ? "linear-gradient(135deg, rgba(251,191,36,0.25), rgba(251,191,36,0.1))"
                        : "linear-gradient(135deg, rgba(251,191,36,0.5), rgba(251,191,36,0.25))",
                    }}
                  >
                    <motion.div
                      key={isDark ? "sun" : "moon"}
                      initial={{ rotate: -30, opacity: 0, scale: 0.7 }}
                      animate={{ rotate: 0, opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {isDark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-amber-600" />}
                    </motion.div>
                  </div>
                  <div>
                    <p className={`text-[14px] font-black leading-tight ${isDark ? "text-white" : "text-amber-900"}`}>
                      {isDark ? "Tryb dzienny" : "Tryb nocny"}
                    </p>
                    <p className={`text-[10px] font-medium mt-0.5 ${isDark ? "text-white/45" : "text-amber-700/65"}`}>
                      {isDark ? "Przełącz na jasny motyw" : "Przełącz na ciemny motyw"}
                    </p>
                  </div>
                </div>
                <div
                  className="relative h-7 w-12 rounded-full shrink-0 transition-colors duration-300"
                  style={{ background: isDark ? "#f59e0b" : "#e2e8f0" }}
                >
                  <motion.div
                    animate={{ x: isDark ? 20 : 2 }}
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    className="absolute top-1 h-5 w-5 rounded-full bg-white shadow-md"
                  />
                </div>
              </motion.button>
            </div>

            <div className="mx-4 h-px bg-border/20 shrink-0" />

            {/* Scrollable content */}
            <div className="relative z-10 flex-1 overflow-y-auto px-4 py-3 space-y-5">
              {/* Categories */}
              <div>
                <p className="mb-2.5 text-[10px] font-black uppercase tracking-[0.22em] text-foreground/30">Kategorie</p>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <motion.button
                        key={item.href}
                        type="button"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.22, delay: i * 0.035, ease: [0.22, 1, 0.36, 1] }}
                        onClick={() => go(item.href)}
                        className="relative flex items-center gap-2.5 overflow-hidden rounded-[1.1rem] p-3 text-left active:scale-[0.96] transition-transform duration-150"
                        style={{
                          background: `linear-gradient(135deg, ${item.from}18, ${item.to}0d)`,
                          border: `1px solid ${item.from}28`,
                        }}
                      >
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.6rem] shadow-sm"
                          style={{ background: `linear-gradient(135deg, ${item.from}, ${item.to})` }}
                        >
                          <Icon className="h-3.5 w-3.5 text-white" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12px] font-bold text-foreground leading-tight truncate">{item.label}</p>
                          <p className="text-[9px] font-medium text-foreground/45 truncate">{item.sublabel}</p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Services */}
              <div>
                <p className="mb-2.5 text-[10px] font-black uppercase tracking-[0.22em] text-foreground/30">Usługi</p>
                <div className="space-y-1.5">
                  {services.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <motion.button
                        key={item.href}
                        type="button"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.22, delay: 0.25 + i * 0.035, ease: [0.22, 1, 0.36, 1] }}
                        onClick={() => go(item.href)}
                        className="flex w-full items-center gap-3 rounded-[1rem] border border-border/20 bg-card/80 px-3 py-2.5 text-left active:scale-[0.98] transition-transform duration-150"
                      >
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.6rem] shadow-sm"
                          style={{ background: `linear-gradient(135deg, ${item.from}, ${item.to})` }}
                        >
                          <Icon className="h-3.5 w-3.5 text-white" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[12.5px] font-bold text-foreground leading-tight">{item.label}</p>
                          <p className="text-[9.5px] font-medium text-muted-foreground mt-0.5">{item.sublabel}</p>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-foreground/25" />
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div
              className="relative z-10 px-5 py-3 border-t border-border/15 shrink-0"
              style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
            >
              <p className="text-center text-[10px] font-medium text-foreground/25">Love Bydgoszcz · Portal miejski</p>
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

      {/* Top bar — always on top (z-[180]) */}
      <div
        className="fixed inset-x-0 top-0 z-[180] border-b border-border/15 bg-background/80 shadow-[0_12px_40px_-24px_rgba(0,0,0,0.28)] supports-[backdrop-filter]:bg-background/60"
        style={{ backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)" }}
      >
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,hsl(var(--background)/0.9),hsl(var(--background)/0.65))]" />
        <div className="pointer-events-none absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/15 to-transparent" />
        <div
          className="relative flex items-center justify-between px-4 py-2"
          style={{ paddingTop: "calc(0.5rem + env(safe-area-inset-top, 0px))" }}
        >
          {/* Logo — always visible */}
          <Link to="/" className="flex items-center">
            <img
              src="/assets/logo-lovebydgoszcz.png"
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
              <span className="text-[10px] font-semibold capitalize text-foreground/40">{dayName},</span>
              <span className="text-[10px] font-bold capitalize text-foreground/60">{dateStr}</span>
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
              {/* Menu button — modern hamburger with dot */}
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