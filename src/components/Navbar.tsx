import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Newspaper, Bell, Users, Heart, TramFront, CloudSun, HeartPulse,
  PlaySquare, Search, Menu, X, Sun, Moon, ChevronDown, Trophy,
  Building2, HardHat, Target, MoreHorizontal, Mail, Phone, MapPin,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { useIsMobile } from "@/hooks/use-mobile";

// Per-category accent colors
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

// Tooltip descriptions for each nav item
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
  { name: "Nekrologi", path: "/nekrolog",      icon: Heart },
  { name: "Transport", path: "/rozklad-jazdy", icon: TramFront },
  { name: "Pogoda",    path: "/pogoda",        icon: CloudSun },
];

const kontaktLinks = [
  { name: "Nasze Działania", path: "/nasze-dzialania", icon: Target, desc: "Inicjatywy i projekty redakcji" },
  { name: "Napisz do nas",   path: "/kontakt",         icon: Mail,   desc: "Formularz kontaktowy" },
];

const allLinks = [...mainNavLinks, ...moreLinks, { name: "Kontakt", path: "/kontakt", icon: Mail }];

// Tooltip component
function NavTooltip({ text }: { text: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.92 }}
      transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
      className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 pointer-events-none"
    >
      <div className="whitespace-nowrap rounded-xl border border-border/60 bg-card/98 px-3 py-1.5 text-[11px] font-semibold text-foreground shadow-lg backdrop-blur-xl">
        {text}
        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rotate-45 rounded-sm border-l border-t border-border/60 bg-card/98" />
      </div>
    </motion.div>
  );
}

// Single nav button with tooltip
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
  const cfg = getActiveCfg(link.path);
  const Icon = link.icon;
  const tooltip = NAV_TOOLTIPS[link.path];

  return (
    <div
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
          <NavTooltip text={tooltip} />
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

  useEffect(() => { setMobileOpen(false); setMoreOpen(false); setKontaktOpen(false); }, [location.pathname]);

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
            <motion.div
              animate={scrolled
                ? { backgroundColor: "color-mix(in oklab, var(--background) 96%, transparent)", boxShadow: "0 4px 24px -4px rgba(0,0,0,0.12)", borderColor: "rgba(0,0,0,0.08)" }
                : { backgroundColor: "transparent", boxShadow: "none", borderColor: "transparent" }
              }
              transition={{ duration: 0.3 }}
              className="flex items-center gap-2 rounded-2xl border px-3 py-2 backdrop-blur-xl"
            >
              {/* Logo */}
              <button
                onClick={() => goTo("/")}
                className="flex shrink-0 items-center gap-2 group mr-2"
                aria-label="Love Bydgoszcz — strona główna"
              >
                <img
                  src="/logo-love-bydgoszcz.png"
                  alt="Love Bydgoszcz"
                  className="h-8 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </button>

              {/* Divider */}
              <div className="h-5 w-px bg-border/60 shrink-0" />

              {/* Nav links */}
              <nav className="hidden lg:flex items-center gap-0.5 flex-1 min-w-0 overflow-x-auto scrollbar-hide">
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

                {/* Więcej dropdown — opens on hover OR click */}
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
                    <motion.span animate={{ rotate: moreOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                      <ChevronDown className="h-3 w-3" />
                    </motion.span>
                  </motion.button>

                  <AnimatePresence>
                    {moreOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute top-full left-0 mt-1.5 w-52 rounded-2xl border border-border/60 bg-card/98 p-1.5 shadow-xl backdrop-blur-xl z-50"
                      >
                        {moreLinks.map((link) => {
                          const Icon = link.icon;
                          const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                          const tooltip = NAV_TOOLTIPS[link.path];
                          return (
                            <button
                              key={link.name}
                              onClick={() => goTo(link.path)}
                              className={`group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-150 ${
                                isActive ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
                              }`}
                            >
                              <Icon className="h-4 w-4 shrink-0 mt-0.5" />
                              <div className="text-left">
                                <div className="font-semibold leading-tight">{link.name}</div>
                                {tooltip && <div className="text-[11px] opacity-60 mt-0.5 leading-tight">{tooltip}</div>}
                              </div>
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Kontakt dropdown — opens on hover OR click */}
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
                    <motion.span animate={{ rotate: kontaktOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                      <ChevronDown className="h-3 w-3" />
                    </motion.span>
                  </motion.button>

                  <AnimatePresence>
                    {kontaktOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute top-full right-0 mt-1.5 w-60 rounded-2xl border border-border/60 bg-card/98 p-1.5 shadow-xl backdrop-blur-xl z-50"
                      >
                        {kontaktLinks.map((link) => {
                          const Icon = link.icon;
                          const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                          return (
                            <button
                              key={link.name}
                              onClick={() => goTo(link.path)}
                              className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-150 ${
                                isActive ? "bg-rose-600 text-white" : "text-foreground hover:bg-muted"
                              }`}
                            >
                              <Icon className="h-4 w-4 shrink-0 mt-0.5" />
                              <div className="text-left">
                                <div className="font-semibold leading-tight">{link.name}</div>
                                <div className="text-[11px] opacity-60 mt-0.5 leading-tight">{link.desc}</div>
                              </div>
                            </button>
                          );
                        })}
                        <div className="mx-3 my-2 border-t border-border/40" />
                        <div className="px-3 py-2 space-y-1.5">
                          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                            <Mail className="h-3.5 w-3.5 text-primary" />
                            <span>redakcja@lovebydgoszcz.pl</span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                            <Phone className="h-3.5 w-3.5 text-primary" />
                            <span>+48 52 335 30 00</span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5 text-primary" />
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
                >
                  <Search className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setMobileOpen(v => !v)}
                  className="lg:hidden w-8 h-8 flex items-center justify-center rounded-xl hover:bg-muted transition-colors text-foreground"
                >
                  {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              </div>
            </motion.div>

            {/* Tablet dropdown */}
            <AnimatePresence>
              {mobileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="lg:hidden mt-2 rounded-2xl border border-border/50 bg-background/98 backdrop-blur-xl p-2 shadow-xl"
                >
                  <div className="grid grid-cols-2 gap-1">
                    {allLinks.map((link) => {
                      const Icon = link.icon;
                      const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                      const cfg = getActiveCfg(link.path);
                      return (
                        <button
                          key={link.name}
                          onClick={() => goTo(link.path)}
                          className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-150 ${
                            isActive ? `${cfg.active}` : "text-foreground hover:bg-muted"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          {link.name}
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
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted text-foreground"
                  >
                    <Search className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setMobileOpen(v => !v)}
                    className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-200 ${
                      mobileOpen ? "bg-foreground text-background" : "bg-primary text-primary-foreground"
                    }`}
                  >
                    {mobileOpen ? <X className="h-3.5 w-3.5" /> : <Menu className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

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

            <AnimatePresence>
              {mobileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="mx-auto max-w-md mt-2 rounded-2xl border border-border/60 bg-card/98 p-2 shadow-xl backdrop-blur-xl"
                >
                  <div className="space-y-0.5">
                    {allLinks.map((link) => {
                      const Icon = link.icon;
                      const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                      const cfg = getActiveCfg(link.path);
                      const tooltip = NAV_TOOLTIPS[link.path];
                      return (
                        <button
                          key={link.name}
                          onClick={() => goTo(link.path)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-150 ${
                            isActive ? `${cfg.active} font-bold` : "text-foreground hover:bg-muted/60"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <div className="flex-1 text-left">
                            <div className="font-semibold leading-tight">{link.name}</div>
                            {tooltip && <div className="text-[11px] opacity-55 leading-tight mt-0.5">{tooltip}</div>}
                          </div>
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
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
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

      {/* Day/Night toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isNightMode ? "Tryb dzienny" : "Tryb nocny"}
        aria-pressed={isNightMode}
        className={`fixed z-[170] group flex items-center rounded-full border border-border/75 bg-card/92 px-1 shadow-md backdrop-blur-md transition-all duration-300 hover:border-primary/35 hover:shadow-lg dark:border-primary/18 dark:bg-card/80 ${
          isMobile ? "right-4 top-[4.25rem] h-8" : "right-4 top-3.5 h-8 sm:right-5"
        }`}
      >
        <div
          className={`absolute top-0.5 h-7 w-7 rounded-full bg-primary/12 transition-transform duration-300 dark:bg-primary/20 ${
            isNightMode ? "translate-x-7" : "translate-x-0"
          }`}
        />
        <span className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-300 ${!isNightMode ? "text-primary" : "text-muted-foreground"}`}>
          <Sun className="h-3.5 w-3.5" />
        </span>
        <span className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-300 ${isNightMode ? "text-primary" : "text-muted-foreground"}`}>
          <Moon className="h-3.5 w-3.5" />
        </span>
      </button>
    </>
  );
}