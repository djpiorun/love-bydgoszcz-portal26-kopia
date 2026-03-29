import { CloudSun, Search, ArrowUpRight, Clock3, X, Sun, Moon, ChevronRight, Home, TramFront, Heart, Zap, Users, Building2, Flame, HeartPulse, Music, Palette, TrendingUp } from "lucide-react";
import { Link, useNavigate } from "react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { fetchBydgoszczWeather, toWeatherSummary } from "@/lib/weather";
import type { WeatherSummary } from "@/lib/weather";
import { useIsMobile } from "@/hooks/use-mobile";
import { motion, AnimatePresence } from "framer-motion";

// ─── Date Chip ────────────────────────────────────────────────────────────────

function DateChip() {
  const [label, setLabel] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const day = now.toLocaleDateString("pl-PL", { weekday: "short" });
      const date = now.toLocaleDateString("pl-PL", { day: "numeric", month: "short" });
      setLabel(`${day}, ${date}`);
    };
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="text-[10px] font-semibold text-foreground/40 tracking-tight whitespace-nowrap select-none">
      {label}
    </span>
  );
}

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
      ) : "—"}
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
    if (meta) meta.setAttribute("content", next ? "#0f1117" : "#fafafa");
  };
  return { isDark, toggle };
}

// ─── Day/Night Toggle Button ──────────────────────────────────────────────────

function DayNightToggle({ isDark, onToggle }: { isDark: boolean; onToggle: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileTap={{ scale: 0.82 }}
      aria-label={isDark ? "Tryb dzienny" : "Tryb nocny"}
      className="relative flex h-7 w-7 items-center justify-center rounded-full transition-all duration-300"
      style={{
        background: isDark
          ? "linear-gradient(135deg, rgba(251,191,36,0.22), rgba(245,158,11,0.14))"
          : "linear-gradient(135deg, rgba(148,163,184,0.14), rgba(100,116,139,0.08))",
        border: isDark
          ? "1px solid rgba(251,191,36,0.35)"
          : "1px solid rgba(148,163,184,0.28)",
        boxShadow: isDark
          ? "0 2px 12px rgba(251,191,36,0.25), inset 0 1px 0 rgba(255,255,255,0.1)"
          : "inset 0 1px 0 rgba(255,255,255,0.5)",
      }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={isDark ? "sun" : "moon"}
          initial={{ rotate: -45, opacity: 0, scale: 0.4 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 45, opacity: 0, scale: 0.4 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {isDark ? (
            <Sun className="h-3.5 w-3.5 text-amber-400" />
          ) : (
            <Moon className="h-3.5 w-3.5 text-slate-500" />
          )}
        </motion.div>
      </AnimatePresence>
    </motion.button>
  );
}

// ─── Search Overlay ───────────────────────────────────────────────────────────
// Backdrop: z-[175] (below top bar z-[190] and bottom nav z-[185])
// Panel: z-[176]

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
    const next = [query, ...history.filter(i => i !== query)].slice(0, 6);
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
    const q = query.trim();
    if (!q) return;
    saveHistory(q);
    navigate(`/szukaj?q=${encodeURIComponent(q)}`);
    onClose();
    setValue("");
  };

  const removeHistoryItem = (item: string) => {
    const next = history.filter(e => e !== item);
    setHistory(next);
    localStorage.setItem("searchHistory", JSON.stringify(next));
  };

  const items = useMemo(() => {
    if (normalized.length >= 2 && suggestions) {
      return suggestions.slice(0, 6).map(a => ({
        key: a._id,
        title: a.title,
        subtitle: a.author || "Artykuł",
        onClick: () => openResult(a.slug, a._id),
        isHistory: false,
      }));
    }
    return history.map(item => ({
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
          {/* Backdrop — dark solid, does NOT bleed into panel */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[175]"
            style={{
              background: "rgba(0,0,0,0.5)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
            }}
          />

          {/* Search panel — fully opaque, no transparency bleed */}
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-4 z-[176]"
            style={{ top: "calc(env(safe-area-inset-top, 0px) + 4.2rem)" }}
          >
            <div
              className="mx-auto max-w-md overflow-hidden rounded-[1.75rem]"
              style={{
                background: "var(--search-panel-bg, hsl(var(--background)))",
                border: "1px solid hsl(var(--border)/0.5)",
                boxShadow: "0 32px 80px -16px rgba(0,0,0,0.45), 0 8px 24px -8px rgba(0,0,0,0.2)",
              }}
            >
              {/* Subtle top accent line */}
              <div className="h-0.5 w-full" style={{ background: "linear-gradient(90deg, transparent, hsl(var(--primary)/0.4), transparent)" }} />

              <div className="p-3">
                {/* Input row */}
                <div
                  className="flex items-center gap-2.5 rounded-[1.25rem] px-3.5"
                  style={{
                    background: "hsl(var(--muted))",
                    border: "1px solid hsl(var(--border)/0.5)",
                  }}
                >
                  <Search className="h-4 w-4 shrink-0 text-muted-foreground/60" />
                  <input
                    autoFocus
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") submitSearch(value); }}
                    placeholder="Szukaj artykułów i tematów..."
                    className="h-12 flex-1 bg-transparent text-[14px] font-medium text-foreground outline-none placeholder:text-muted-foreground/50"
                  />
                  {value && (
                    <button
                      type="button"
                      onClick={() => setValue("")}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-background/80 text-muted-foreground active:scale-90 transition-transform"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Results list */}
                {items.length > 0 && (
                  <div
                    className="mt-2.5 overflow-hidden rounded-[1.25rem]"
                    style={{
                      border: "1px solid hsl(var(--border)/0.4)",
                      background: "hsl(var(--card))",
                    }}
                  >
                    {items.map((item, index) => (
                      <div
                        key={item.key}
                        className={`flex items-center gap-3 px-4 py-2.5 ${index < items.length - 1 ? "border-b border-border/20" : ""}`}
                      >
                        <button type="button" onClick={item.onClick} className="flex flex-1 items-center gap-3 text-left">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.75rem]"
                            style={{ background: "hsl(var(--primary)/0.1)" }}
                          >
                            {!item.isHistory
                              ? <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
                              : <Clock3 className="h-3.5 w-3.5 text-primary/70" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-bold text-foreground">{item.title}</span>
                            <span className="block truncate text-[10px] text-muted-foreground/65">{item.subtitle}</span>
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
                    className="mt-2 w-full rounded-[1.1rem] bg-primary py-2.5 text-[13px] font-black text-primary-foreground active:scale-[0.98] transition-transform duration-150"
                    style={{ boxShadow: "0 4px 16px -4px hsl(var(--primary)/0.45)" }}
                  >
                    Szukaj: „{normalized}"
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Full-screen Menu Overlay ─────────────────────────────────────────────────
// z-[205] — above top bar z-[190] and bottom nav z-[185]

export function GlobalMenuOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate();
  const { isDark, toggle: toggleDark } = useDarkMode();

  const categories = [
    { href: "/miasto",        label: "Miasto",        icon: Building2,  from: "#2563eb", to: "#0891b2" },
    { href: "/rozrywka",      label: "Rozrywka",      icon: Music,      from: "#e11d48", to: "#db2777" },
    { href: "/kultura",       label: "Kultura",       icon: Palette,    from: "#d97706", to: "#ea580c" },
    { href: "/biznes",        label: "Biznes",        icon: TrendingUp, from: "#059669", to: "#0d9488" },
    { href: "/gastronomia",   label: "Gastronomia",   icon: Flame,      from: "#ea580c", to: "#dc2626" },
    { href: "/bydgoszczanie", label: "Bydgoszczanie", icon: Users,      from: "#7c3aed", to: "#9333ea" },
    { href: "/medyczna",      label: "Medycyna",      icon: HeartPulse, from: "#0d9488", to: "#0891b2" },
  ];

  const services = [
    { href: "/aktualizacje",  label: "Aktualizacje",   sublabel: "Na żywo",     icon: Zap,      color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
    { href: "/pogoda",        label: "Pogoda",         sublabel: "Bydgoszcz",   icon: CloudSun, color: "#0ea5e9", bg: "rgba(14,165,233,0.12)" },
    { href: "/rozklad-jazdy", label: "Rozkład MZK",    sublabel: "Komunikacja", icon: TramFront,color: "#3b82f6", bg: "rgba(59,130,246,0.12)" },
    { href: "/nekrolog",      label: "Strefa Pamięci", sublabel: "Nekrologi",   icon: Heart,    color: "#64748b", bg: "rgba(100,116,139,0.12)" },
    { href: "/autor",         label: "Autorzy",        sublabel: "Redakcja",    icon: Users,    color: "#8b5cf6", bg: "rgba(139,92,246,0.12)" },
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
            transition={{ duration: 0.28 }}
            onClick={onClose}
            className="fixed inset-0 z-[203]"
            style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}
          />

          {/* Full-screen panel */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-[205] flex flex-col overflow-hidden"
            style={{
              height: "100dvh",
              background: isDark
                ? "linear-gradient(160deg, #0d1117 0%, #111827 40%, #0d1117 100%)"
                : "linear-gradient(160deg, #ffffff 0%, #f8fafc 40%, #ffffff 100%)",
              boxShadow: "0 -40px 100px -20px rgba(0,0,0,0.6)",
            }}
          >
            {/* ── Decorative background ── */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {/* Large ambient blobs */}
              <div
                className="absolute -right-24 -top-24 h-80 w-80 rounded-full blur-3xl"
                style={{ background: isDark ? "radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)" : "radial-gradient(circle, rgba(37,99,235,0.07) 0%, transparent 70%)" }}
              />
              <div
                className="absolute -left-20 bottom-[15%] h-72 w-72 rounded-full blur-3xl"
                style={{ background: isDark ? "radial-gradient(circle, rgba(225,29,72,0.1) 0%, transparent 70%)" : "radial-gradient(circle, rgba(225,29,72,0.05) 0%, transparent 70%)" }}
              />
              <div
                className="absolute left-[35%] top-[38%] h-48 w-48 rounded-full blur-2xl"
                style={{ background: isDark ? "radial-gradient(circle, rgba(14,165,233,0.08) 0%, transparent 70%)" : "radial-gradient(circle, rgba(14,165,233,0.04) 0%, transparent 70%)" }}
              />
              {/* Subtle dot grid */}
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage: isDark
                    ? "radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)"
                    : "radial-gradient(circle, rgba(0,0,0,0.04) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />
              {/* Top gradient fade */}
              <div
                className="absolute inset-x-0 top-0 h-56"
                style={{
                  background: isDark
                    ? "linear-gradient(180deg, rgba(37,99,235,0.06) 0%, transparent 100%)"
                    : "linear-gradient(180deg, rgba(37,99,235,0.03) 0%, transparent 100%)",
                }}
              />
              {/* Floating decorative shapes */}
              <motion.div
                animate={{ y: [-6, 6, -6], rotate: [0, 5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute right-[12%] top-[18%] h-12 w-12 rounded-[0.8rem]"
                style={{
                  border: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(0,0,0,0.05)",
                  background: isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.02)",
                }}
              />
              <motion.div
                animate={{ y: [5, -5, 5], rotate: [0, -4, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute left-[8%] top-[28%] h-8 w-8 rounded-full"
                style={{
                  border: isDark ? "1px solid rgba(225,29,72,0.15)" : "1px solid rgba(225,29,72,0.08)",
                  background: isDark ? "rgba(225,29,72,0.05)" : "rgba(225,29,72,0.02)",
                }}
              />
              <motion.div
                animate={{ y: [-4, 4, -4] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                className="absolute right-[20%] bottom-[22%] h-6 w-6 rounded-full"
                style={{
                  background: isDark ? "rgba(14,165,233,0.1)" : "rgba(14,165,233,0.05)",
                }}
              />
              <motion.div
                animate={{ y: [3, -3, 3], x: [-2, 2, -2] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="absolute left-[45%] bottom-[35%] h-4 w-4 rounded-sm rotate-45"
                style={{
                  border: isDark ? "1px solid rgba(251,191,36,0.15)" : "1px solid rgba(251,191,36,0.1)",
                  background: isDark ? "rgba(251,191,36,0.05)" : "rgba(251,191,36,0.03)",
                }}
              />
            </div>

            {/* Safe area top padding */}
            <div style={{ paddingTop: "env(safe-area-inset-top, 0px)" }} />

            {/* Header */}
            <div className="relative z-10 flex items-center justify-between px-5 pt-4 pb-3 shrink-0">
              <div className="flex items-center gap-3">
                <img
                  src="/logo-love-bydgoszcz.png"
                  alt="Love Bydgoszcz"
                  className="h-8 w-auto object-contain"
                  onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
              </div>
              <div className="flex items-center gap-2">
                {/* Day/Night toggle */}
                <motion.button
                  type="button"
                  onClick={toggleDark}
                  whileTap={{ scale: 0.88 }}
                  className="relative flex h-8 items-center gap-2 overflow-hidden rounded-full px-3 text-[11px] font-black transition-all duration-300"
                  style={{
                    background: isDark
                      ? "linear-gradient(135deg, rgba(251,191,36,0.2), rgba(245,158,11,0.14))"
                      : "linear-gradient(135deg, rgba(100,116,139,0.12), rgba(71,85,105,0.08))",
                    border: isDark ? "1px solid rgba(251,191,36,0.35)" : "1px solid rgba(100,116,139,0.22)",
                    color: isDark ? "#fbbf24" : "#64748b",
                    boxShadow: isDark ? "0 2px 12px rgba(251,191,36,0.2)" : "none",
                  }}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={isDark ? "sun" : "moon"}
                      initial={{ rotate: -30, opacity: 0, scale: 0.6 }}
                      animate={{ rotate: 0, opacity: 1, scale: 1 }}
                      exit={{ rotate: 30, opacity: 0, scale: 0.6 }}
                      transition={{ duration: 0.2 }}
                    >
                      {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                    </motion.div>
                  </AnimatePresence>
                  <span>{isDark ? "Dzień" : "Noc"}</span>
                </motion.button>

                {/* Close button */}
                <motion.button
                  type="button"
                  onClick={onClose}
                  whileTap={{ scale: 0.85, rotate: 90 }}
                  transition={{ duration: 0.18 }}
                  className="flex h-8 w-8 items-center justify-center rounded-full"
                  style={{
                    background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
                    border: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0,0,0,0.08)",
                    color: isDark ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.5)",
                  }}
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>
            </div>

            {/* Thin divider */}
            <div
              className="mx-5 shrink-0"
              style={{
                height: "1px",
                background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
              }}
            />

            {/* Scrollable content */}
            <div className="relative z-10 flex-1 overflow-y-auto px-5 py-5 space-y-6">

              {/* Categories — 2-col gradient cards */}
              <div>
                <p
                  className="mb-3 text-[9px] font-black uppercase tracking-[0.28em]"
                  style={{ color: isDark ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.3)" }}
                >
                  Kategorie
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((cat, i) => {
                    const Icon = cat.icon;
                    return (
                      <motion.button
                        key={cat.href}
                        type="button"
                        initial={{ opacity: 0, y: 14, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.24, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                        onClick={() => go(cat.href)}
                        className="relative flex items-center gap-2.5 overflow-hidden rounded-[1.1rem] px-3.5 py-3 text-left active:scale-[0.96] transition-transform duration-150"
                        style={{
                          background: `linear-gradient(135deg, ${cat.from}, ${cat.to})`,
                          boxShadow: `0 6px 20px -8px ${cat.from}60`,
                        }}
                      >
                        {/* Shine */}
                        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.22)_0%,transparent_50%)] pointer-events-none" />
                        <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.65rem] bg-white/22">
                          <Icon className="h-4 w-4 text-white" />
                        </div>
                        <span className="relative z-10 text-[13px] font-black text-white leading-tight drop-shadow-sm">{cat.label}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="h-px flex-1" style={{ background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)" }} />
                <span
                  className="text-[8.5px] font-black uppercase tracking-[0.26em]"
                  style={{ color: isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.25)" }}
                >
                  Usługi
                </span>
                <div className="h-px flex-1" style={{ background: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)" }} />
              </div>

              {/* Services — list rows */}
              <div className="space-y-1.5">
                {services.map((svc, i) => {
                  const Icon = svc.icon;
                  return (
                    <motion.button
                      key={svc.href}
                      type="button"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.22, delay: 0.3 + i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => go(svc.href)}
                      className="flex w-full items-center gap-3 rounded-[1rem] px-3.5 py-3 text-left active:scale-[0.97] transition-transform duration-150"
                      style={{
                        background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
                        border: isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid rgba(0,0,0,0.06)",
                      }}
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.7rem]"
                        style={{ background: svc.bg, border: `1px solid ${svc.color}22` }}
                      >
                        <Icon className="h-4 w-4" style={{ color: svc.color }} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-[12.5px] font-bold leading-tight truncate"
                          style={{ color: isDark ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.75)" }}
                        >
                          {svc.label}
                        </p>
                        <p
                          className="text-[9.5px] font-medium truncate"
                          style={{ color: isDark ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)" }}
                        >
                          {svc.sublabel}
                        </p>
                      </div>
                      <ChevronRight
                        className="h-3.5 w-3.5 shrink-0"
                        style={{ color: isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)" }}
                      />
                    </motion.button>
                  );
                })}
              </div>

              {/* Home shortcut */}
              <motion.button
                type="button"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.55 }}
                onClick={() => go("/")}
                className="flex w-full items-center justify-between rounded-[1rem] px-4 py-3 active:scale-[0.98] transition-transform duration-150"
                style={{
                  background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.02)",
                  border: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(0,0,0,0.05)",
                }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-[0.7rem]"
                    style={{ background: "hsl(var(--primary)/0.12)", border: "1px solid hsl(var(--primary)/0.2)" }}
                  >
                    <Home className="h-4 w-4 text-primary" />
                  </span>
                  <span
                    className="text-[13px] font-bold"
                    style={{ color: isDark ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.65)" }}
                  >
                    Strona główna
                  </span>
                </div>
                <ChevronRight
                  className="h-4 w-4"
                  style={{ color: isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)" }}
                />
              </motion.button>

              {/* Bottom safe area spacer */}
              <div style={{ height: "env(safe-area-inset-bottom, 1rem)" }} />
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
  const { isDark, toggle: toggleDark } = useDarkMode();

  if (!isMobile) return null;

  return (
    <>
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <GlobalMenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* Top bar — z-[190], stays above search overlay (z-[175/176]) */}
      <div
        className="fixed inset-x-0 top-0 z-[190]"
        style={{
          background: "hsl(var(--background)/0.94)",
          borderBottom: "1px solid hsl(var(--border)/0.2)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
        }}
      >
        <div
          className="flex items-center justify-between px-4 py-2"
          style={{ paddingTop: "calc(0.5rem + env(safe-area-inset-top, 0px))" }}
        >
          {/* Left: Logo + date */}
          <div className="flex items-center gap-2.5 min-w-0">
            <Link to="/" className="flex items-center shrink-0">
              <img
                src="/logo-love-bydgoszcz.png"
                alt="Love Bydgoszcz"
                className="h-8 w-auto object-contain block"
                style={{ maxWidth: "130px" }}
                onError={e => {
                  const img = e.target as HTMLImageElement;
                  img.src = "/logo.png";
                  img.onerror = () => { img.style.display = "none"; };
                }}
              />
            </Link>
            <DateChip />
          </div>

          {/* Right: weather + day/night + search + menu */}
          <div className="flex items-center gap-1.5 shrink-0">
            <WeatherChip />

            {/* Day/Night toggle */}
            <DayNightToggle isDark={isDark} onToggle={toggleDark} />

            {/* Search button */}
            <motion.button
              type="button"
              onClick={() => { setSearchOpen(v => !v); }}
              whileTap={{ scale: 0.85 }}
              className="flex h-7 w-7 items-center justify-center rounded-full transition-all duration-150"
              style={{
                background: searchOpen ? "hsl(var(--primary)/0.12)" : "hsl(var(--card)/0.8)",
                border: searchOpen ? "1px solid hsl(var(--primary)/0.35)" : "1px solid hsl(var(--border)/0.4)",
                color: searchOpen ? "hsl(var(--primary))" : "hsl(var(--foreground)/0.55)",
              }}
            >
              <Search className="h-3.5 w-3.5" />
            </motion.button>

            {/* Menu button */}
            <motion.button
              type="button"
              onClick={() => setMenuOpen(true)}
              whileTap={{ scale: 0.85 }}
              className="flex h-7 w-7 items-center justify-center rounded-full transition-all duration-150"
              style={{
                background: "hsl(var(--card)/0.8)",
                border: "1px solid hsl(var(--border)/0.4)",
                color: "hsl(var(--foreground)/0.55)",
              }}
              aria-label="Menu"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="1" y="3" width="12" height="1.5" rx="0.75" fill="currentColor" />
                <rect x="1" y="6.25" width="8" height="1.5" rx="0.75" fill="currentColor" />
                <rect x="1" y="9.5" width="10" height="1.5" rx="0.75" fill="currentColor" />
              </svg>
            </motion.button>
          </div>
        </div>
      </div>
    </>
  );
}