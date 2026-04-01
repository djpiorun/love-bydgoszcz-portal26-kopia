import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Newspaper, Bell, Users, Heart, TramFront, CloudSun, HeartPulse,
  PlaySquare, Search, Menu, X, Sun, Moon, ChevronDown, Trophy,
  Building2, HardHat, Target, MoreHorizontal, Mail, Phone, MapPin,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { useIsMobile } from "@/hooks/use-mobile";

const CATEGORY_COLORS: Record<string, { active: string; dot: string }> = {
  "/sport":           { active: "bg-blue-600 text-white",    dot: "bg-blue-500" },
  "/polityka":        { active: "bg-slate-700 text-white",   dot: "bg-slate-500" },
  "/inwestycje":      { active: "bg-orange-600 text-white",  dot: "bg-orange-500" },
  "/nasze-dzialania": { active: "bg-emerald-600 text-white", dot: "bg-emerald-500" },
  "/nasze_dzialania": { active: "bg-emerald-600 text-white", dot: "bg-emerald-500" },
  "/medyczna":        { active: "bg-teal-600 text-white",    dot: "bg-teal-500" },
  "/kontakt":         { active: "bg-rose-600 text-white",    dot: "bg-rose-500" },
};
const DEFAULT_ACTIVE = { active: "bg-primary text-primary-foreground", dot: "bg-primary" };

function getActiveCfg(pathname: string) {
  const match = Object.keys(CATEGORY_COLORS).find(
    k => pathname === k || pathname.startsWith(k + "/")
  );
  return match ? CATEGORY_COLORS[match] : DEFAULT_ACTIVE;
}

const NAV_TOOLTIPS: Record<string, string> = {
  "/miasto":          "Najnowsze miejskie informacje",
  "/sport":           "Miejska kultura sportu i wyniki",
  "/polityka":        "Polityka lokalna i samorząd",
  "/inwestycje":      "Inwestycje i rozwój Bydgoszczy",
  "/nasze-dzialania": "Nasze inicjatywy i projekty",
  "/aktualizacje":    "Bieżące aktualizacje portalu",
  "/bydgoszczanie":   "Ludzie i społeczność Bydgoszczy",
  "/medyczna":        "Zdrowie i medycyna w mieście",
  "/nekrolog":        "Strefa Pamięci — nekrologi",
  "/rozklad-jazdy":   "Rozkład jazdy MZK Bydgoszcz",
  "/pogoda":          "Aktualna pogoda w Bydgoszczy",
  "/kontakt":         "Skontaktuj się z redakcją",
};

const mainNavLinks = [
  { name: "Wiadomości",    path: "/miasto",          icon: Newspaper },
  { name: "Sport",         path: "/sport",           icon: Trophy },
  { name: "Polityka",      path: "/polityka",        icon: Building2 },
  { name: "Inwestycje",    path: "/inwestycje",      icon: HardHat },
  { name: "Aktualizacje",  path: "/aktualizacje",    icon: Bell },
  { name: "Bydgoszczanie", path: "/bydgoszczanie",   icon: Users },
  { name: "Medycyna",      path: "/medyczna",        icon: HeartPulse },
];

const moreLinks = [
  { name: "Nekrologi", path: "/nekrolog",      icon: Heart,     desc: "Strefa Pamięci — nekrologi" },
  { name: "Transport", path: "/rozklad-jazdy", icon: TramFront, desc: "Rozkład jazdy MZK Bydgoszcz" },
  { name: "Pogoda",    path: "/pogoda",        icon: CloudSun,  desc: "Aktualna pogoda w Bydgoszczy" },
];

const kontaktLinks = [
  { name: "Nasze Działania", path: "/nasze-dzialania", icon: Target, desc: "Inicjatywy i projekty redakcji" },
  { name: "Napisz do nas",   path: "/kontakt",         icon: Mail,   desc: "Formularz kontaktowy" },
];

const allLinks = [
  ...mainNavLinks,
  ...moreLinks.map(l => ({ name: l.name, path: l.path, icon: l.icon })),
  { name: "Nasze Działania", path: "/nasze-dzialania", icon: Target },
  { name: "Kontakt",         path: "/kontakt",         icon: Mail },
];

// Tooltip — rendered in a portal-like fixed position to avoid overflow clipping
function NavTooltip({ text, anchorRef }: { text: string; anchorRef: React.RefObject<HTMLDivElement | null> }) {
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useEffect(() => {
    if (!anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    setPos({
      left: rect.left + rect.width / 2,
      top: rect.bottom + 8,
    });
  }, [anchorRef]);

  if (!pos) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.94 }}
      transition={{ duration: 0.14, ease: "easeOut" }}
      className="fixed z-[200] pointer-events-none"
      style={{ left: pos.left, top: pos.top, transform: "translateX(-50%)" }}
    >
      <div className="whitespace-nowrap rounded-xl border border-border/70 bg-card px-3 py-1.5 text-[11px] font-semibold text-foreground shadow-lg">
        {text}
        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 border-l border-t border-border/70 bg-card" />
      </div>
    </motion.div>
  );
}

function NavBtn({
  link,
  isActive,
  onClick,
}: {
  link: { name: string; path: string; icon: React.ElementType };
  isActive: boolean;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const cfg = getActiveCfg(link.path);
  const Icon = link.icon;
  const tooltip = NAV_TOOLTIPS[link.path];

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.button
        onClick={onClick}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        className={`relative flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-bold transition-all duration-200 ${
          isActive
            ? `${cfg.active} shadow-sm`
            : "text-foreground/65 hover:bg-muted/70 hover:text-foreground"
        }`}
      >
        <Icon className="h-3.5 w-3.5 shrink-0" />
        <span className="whitespace-nowrap">{link.name}</span>
      </motion.button>
      <AnimatePresence>
        {hovered && tooltip && !isActive && (
          <NavTooltip text={tooltip} anchorRef={ref} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled]       = useState(false);
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [searchOpen, setSearchOpen]   = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isNightMode, setIsNightMode] = useState(false);
  const [moreOpen, setMoreOpen]       = useState(false);
  const [kontaktOpen, setKontaktOpen] = useState(false);
  const moreRef    = useRef<HTMLDivElement>(null);
  const kontaktRef = useRef<HTMLDivElement>(null);
  const navigate   = useNavigate();
  const location   = useLocation();
  const isMobile   = useIsMobile();

  useEffect(() => {
    const saved = window.localStorage.getItem("lovebydgoszcz-theme");
    const dark = saved === "night";
    document.documentElement.classList.toggle("dark", dark);
    setIsNightMode(dark);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) setMoreOpen(false);
      if (kontaktRef.current && !kontaktRef.current.contains(e.target as Node)) setKontaktOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
    setKontaktOpen(false);
  }, [location.pathname]);

  const toggleTheme = () => {
    const next = !isNightMode;
    setIsNightMode(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("lovebydgoszcz-theme", next ? "night" : "day");
  };

  const goTo = (path: string) => {
    setMobileOpen(false); setMoreOpen(false); setKontaktOpen(false);
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate(`/szukaj?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false); setSearchQuery("");
    }
  };

  const isMoreActive = moreLinks.some(l => location.pathname === l.path || location.pathname.startsWith(l.path + "/"));
  const isKontaktActive = location.pathname === "/kontakt" || location.pathname === "/nasze-dzialania" || location.pathname.startsWith("/nasze-dzialania/");

  // Scrolled navbar bg — use inline style to avoid Framer interpolating CSS functions
  const navBg = scrolled
    ? "bg-background/95 border-border/40 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.10)]"
    : "bg-transparent border-transparent";

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="fixed top-0 left-0 right-0 z-[140]"
      >
        {/* ── DESKTOP ─────────────────────────────────────────────────── */}
        {!isMobile && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-3">
            <div
              className={`flex items-center gap-2 rounded-2xl border px-3 py-2 backdrop-blur-xl transition-all duration-300 ${navBg}`}
            >
              {/* Logo */}
              <button
                onClick={() => goTo("/")}
                className="flex shrink-0 items-center group mr-2"
                aria-label="Love Bydgoszcz — strona główna"
              >
                <img
                  src="/logo-love-bydgoszcz.png"
                  alt="Love Bydgoszcz"
                  className="h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </button>

              {/* Divider */}
              <div className="h-5 w-px bg-border/50 shrink-0" />

              {/* Nav links — no overflow-x-auto so tooltips aren't clipped */}
              <nav className="hidden lg:flex items-center gap-1 flex-1 min-w-0 flex-wrap">
                {mainNavLinks.map((link) => {
                  const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                  return (
                    <NavBtn
                      key={link.name}
                      link={link}
                      isActive={isActive}
                      onClick={() => goTo(link.path)}
                    />
                  );
                })}

                {/* Więcej dropdown */}
                <div
                  ref={moreRef}
                  className="relative shrink-0"
                  onMouseEnter={() => setMoreOpen(true)}
                  onMouseLeave={() => setMoreOpen(false)}
                >
                  <motion.button
                    onClick={() => setMoreOpen(v => !v)}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-bold transition-all duration-200 ${
                      isMoreActive || moreOpen
                        ? "bg-muted text-foreground"
                        : "text-foreground/65 hover:bg-muted/70 hover:text-foreground"
                    }`}
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                    <span>Więcej</span>
                    <motion.span
                      animate={{ rotate: moreOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center"
                    >
                      <ChevronDown className="h-3 w-3" />
                    </motion.span>
                  </motion.button>

                  <AnimatePresence>
                    {moreOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="absolute top-full left-0 mt-2 w-56 rounded-2xl border border-border/60 bg-card p-1.5 shadow-xl backdrop-blur-xl z-[160]"
                      >
                        {moreLinks.map((link) => {
                          const Icon = link.icon;
                          const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                          return (
                            <button
                              key={link.name}
                              onClick={() => goTo(link.path)}
                              className={`group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-150 ${
                                isActive ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
                              }`}
                            >
                              <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${isActive ? "bg-white/20" : "bg-muted group-hover:bg-background"}`}>
                                <Icon className="h-3.5 w-3.5" />
                              </div>
                              <div className="text-left">
                                <div className="font-semibold leading-tight">{link.name}</div>
                                <div className={`text-[11px] mt-0.5 leading-tight ${isActive ? "opacity-70" : "text-muted-foreground"}`}>{link.desc}</div>
                              </div>
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Kontakt dropdown */}
                <div
                  ref={kontaktRef}
                  className="relative shrink-0"
                  onMouseEnter={() => setKontaktOpen(true)}
                  onMouseLeave={() => setKontaktOpen(false)}
                >
                  <motion.button
                    onClick={() => setKontaktOpen(v => !v)}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-bold transition-all duration-200 ${
                      isKontaktActive || kontaktOpen
                        ? "bg-rose-600 text-white shadow-sm"
                        : "text-foreground/65 hover:bg-muted/70 hover:text-foreground"
                    }`}
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Kontakt</span>
                    <motion.span
                      animate={{ rotate: kontaktOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center"
                    >
                      <ChevronDown className="h-3 w-3" />
                    </motion.span>
                  </motion.button>

                  <AnimatePresence>
                    {kontaktOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.16, ease: "easeOut" }}
                        className="absolute top-full right-0 mt-2 w-64 rounded-2xl border border-border/60 bg-card p-1.5 shadow-xl backdrop-blur-xl z-[160]"
                      >
                        {kontaktLinks.map((link) => {
                          const Icon = link.icon;
                          const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                          return (
                            <button
                              key={link.name}
                              onClick={() => goTo(link.path)}
                              className={`group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-150 ${
                                isActive ? "bg-rose-600 text-white" : "text-foreground hover:bg-muted"
                              }`}
                            >
                              <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${isActive ? "bg-white/20" : "bg-muted group-hover:bg-background"}`}>
                                <Icon className="h-3.5 w-3.5" />
                              </div>
                              <div className="text-left">
                                <div className="font-semibold leading-tight">{link.name}</div>
                                <div className={`text-[11px] mt-0.5 leading-tight ${isActive ? "opacity-70" : "text-muted-foreground"}`}>{link.desc}</div>
                              </div>
                            </button>
                          );
                        })}
                        <div className="mx-3 my-1.5 border-t border-border/40" />
                        <div className="px-3 py-2 space-y-1.5">
                          <a href="mailto:redakcja@lovebydgoszcz.pl" className="flex items-center gap-2 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                            <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                            <span>redakcja@lovebydgoszcz.pl</span>
                          </a>
                          <a href="tel:+48523353000" className="flex items-center gap-2 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                            <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                            <span>+48 52 335 30 00</span>
                          </a>
                          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                            <span>Bydgoszcz, Polska</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </nav>

              {/* Right actions */}
              <div className="flex items-center gap-1 ml-auto shrink-0">
                <button
                  onClick={() => navigate("/rolka")}
                  className="hidden sm:flex items-center justify-center w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-xl hover:opacity-90 transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm"
                  aria-label="Rolki"
                >
                  <PlaySquare className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setSearchOpen(v => !v)}
                  className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-muted transition-all duration-200 text-foreground/70 hover:text-foreground"
                  aria-label="Szukaj"
                >
                  <Search className="w-4 h-4" />
                </button>
                {/* Day/Night toggle — inline in navbar */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={isNightMode ? "Tryb dzienny" : "Tryb nocny"}
                  aria-pressed={isNightMode}
                  className="relative flex h-8 w-[3.75rem] items-center rounded-full border border-border/60 bg-muted px-0.5 transition-all duration-300 hover:border-primary/40"
                >
                  <motion.div
                    animate={{ x: isNightMode ? "1.75rem" : "0rem" }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-card shadow-sm"
                  >
                    {isNightMode
                      ? <Moon className="h-3.5 w-3.5 text-primary" />
                      : <Sun className="h-3.5 w-3.5 text-primary" />
                    }
                  </motion.div>
                </button>
                {/* Tablet hamburger */}
                <button
                  onClick={() => setMobileOpen(v => !v)}
                  className="lg:hidden w-8 h-8 flex items-center justify-center rounded-xl hover:bg-muted transition-colors text-foreground"
                  aria-label={mobileOpen ? "Zamknij menu" : "Otwórz menu"}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {mobileOpen
                      ? <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><X className="w-4 h-4" /></motion.span>
                      : <motion.span key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}><Menu className="w-4 h-4" /></motion.span>
                    }
                  </AnimatePresence>
                </button>
              </div>
            </div>

            {/* Tablet dropdown */}
            <AnimatePresence>
              {mobileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="lg:hidden mt-2 rounded-2xl border border-border/50 bg-card/98 backdrop-blur-xl p-2 shadow-xl"
                >
                  <div className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                    {allLinks.map((link) => {
                      const Icon = link.icon;
                      const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                      const cfg = getActiveCfg(link.path);
                      return (
                        <button
                          key={link.path}
                          onClick={() => goTo(link.path)}
                          className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-150 ${
                            isActive ? `${cfg.active}` : "text-foreground hover:bg-muted"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{link.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* ── MOBILE ──────────────────────────────────────────────────── */}
        {isMobile && (
          <div className="px-3 pt-2">
            <div className="mx-auto max-w-md rounded-2xl border border-border/60 bg-card/96 px-3 py-2 shadow-lg backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2">
                <button onClick={() => goTo("/")} className="flex items-center gap-2 min-w-0">
                  <img src="/logo-love-bydgoszcz.png" alt="Love Bydgoszcz" className="h-7 w-auto object-contain shrink-0" />
                  <span className="truncate text-sm font-black text-foreground">Love Bydgoszcz</span>
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => setSearchOpen(v => !v)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted text-foreground hover:bg-accent transition-colors"
                    aria-label="Szukaj"
                  >
                    <Search className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setMobileOpen(v => !v)}
                    className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-200 ${
                      mobileOpen ? "bg-foreground text-background" : "bg-primary text-primary-foreground"
                    }`}
                    aria-label={mobileOpen ? "Zamknij menu" : "Otwórz menu"}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      {mobileOpen
                        ? <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}><X className="h-3.5 w-3.5" /></motion.span>
                        : <motion.span key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}><Menu className="h-3.5 w-3.5" /></motion.span>
                      }
                    </AnimatePresence>
                  </button>
                </div>
              </div>

              {/* Mobile search */}
              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden"
                  >
                    <div className="relative mt-2">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                      <input
                        autoFocus
                        type="text"
                        placeholder="Szukaj..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleSearch}
                        className="h-9 w-full rounded-xl border border-border bg-background pl-9 pr-4 text-sm text-foreground outline-none focus:border-primary"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile menu drawer */}
            <AnimatePresence>
              {mobileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="mx-auto max-w-md mt-2 rounded-2xl border border-border/60 bg-card/98 p-2 shadow-xl backdrop-blur-xl"
                >
                  <div className="space-y-0.5">
                    {allLinks.map((link) => {
                      const Icon = link.icon;
                      const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                      const cfg = getActiveCfg(link.path);
                      return (
                        <button
                          key={link.path}
                          onClick={() => goTo(link.path)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-150 ${
                            isActive ? `${cfg.active}` : "text-foreground hover:bg-muted/60"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="flex-1 text-left">{link.name}</span>
                          {isActive && <div className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />}
                        </button>
                      );
                    })}
                    <div className="pt-1 border-t border-border/40 mt-1">
                      <button
                        onClick={() => { navigate("/rolka"); setMobileOpen(false); }}
                        className="flex w-full items-center gap-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 px-3.5 py-2.5 text-sm font-bold text-white"
                      >
                        <PlaySquare className="w-4 h-4" />
                        Rolki
                      </button>
                    </div>
                    <div className="pt-1 border-t border-border/40 mt-1 flex items-center justify-between px-3.5 py-2">
                      <span className="text-xs text-muted-foreground font-semibold">Tryb nocny</span>
                      <button
                        onClick={toggleTheme}
                        className="relative flex h-7 w-[3.25rem] items-center rounded-full border border-border/60 bg-muted px-0.5 transition-all"
                      >
                        <motion.div
                          animate={{ x: isNightMode ? "1.5rem" : "0rem" }}
                          transition={{ type: "spring", stiffness: 500, damping: 30 }}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-card shadow-sm"
                        >
                          {isNightMode
                            ? <Moon className="h-3 w-3 text-primary" />
                            : <Sun className="h-3 w-3 text-primary" />
                          }
                        </motion.div>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Desktop search overlay */}
        {!isMobile && (
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[150] flex items-center justify-center bg-black/55 backdrop-blur-md"
                onClick={() => setSearchOpen(false)}
              >
                <motion.div
                  initial={{ scale: 0.93, opacity: 0, y: 12 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.93, opacity: 0, y: 12 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="relative w-full max-w-xl px-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      autoFocus
                      type="text"
                      placeholder="Szukaj artykułów, wydarzeń, miejsc... (Enter)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={handleSearch}
                      className="w-full pl-14 pr-5 py-4 bg-card rounded-2xl text-base border-2 border-border focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-2xl"
                    />
                    <button
                      onClick={() => setSearchOpen(false)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center w-8 h-8 rounded-xl hover:bg-muted transition-colors"
                      aria-label="Zamknij"
                    >
                      <X className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                  <p className="mt-2.5 text-center text-xs text-muted-foreground">
                    Wciśnij <kbd className="px-1.5 py-0.5 rounded bg-muted font-mono text-xs">Enter</kbd> aby wyszukać
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </motion.header>
    </>
  );
}