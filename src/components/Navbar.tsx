import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Newspaper,
  Bell,
  Users,
  Heart,
  TramFront,
  CloudSun,
  HeartPulse,
  PlaySquare,
  Search,
  Menu,
  X,
  Sun,
  Moon,
  ChevronRight,
  ChevronDown,
  Trophy,
  Building2,
  HardHat,
  Target,
  MoreHorizontal,
} from "lucide-react";
import { useNavigate, useLocation, Link } from "react-router";
import { useIsMobile } from "@/hooks/use-mobile";

// Per-category accent colors for active state
const CATEGORY_COLORS: Record<string, string> = {
  "/sport": "bg-blue-600 text-white shadow-blue-500/30",
  "/polityka": "bg-slate-700 text-white shadow-slate-500/30",
  "/inwestycje": "bg-orange-600 text-white shadow-orange-500/30",
  "/nasze-dzialania": "bg-emerald-600 text-white shadow-emerald-500/30",
  "/nasze_dzialania": "bg-emerald-600 text-white shadow-emerald-500/30",
  "/miasto": "bg-primary text-primary-foreground shadow-primary/30",
  "/aktualizacje": "bg-primary text-primary-foreground shadow-primary/30",
  "/bydgoszczanie": "bg-primary text-primary-foreground shadow-primary/30",
  "/medyczna": "bg-teal-600 text-white shadow-teal-500/30",
};

const mainNavLinks = [
  { name: "Wiadomości", path: "/miasto", icon: Newspaper },
  { name: "Sport", path: "/sport", icon: Trophy },
  { name: "Polityka", path: "/polityka", icon: Building2 },
  { name: "Inwestycje", path: "/inwestycje", icon: HardHat },
  { name: "Nasze Działania", path: "/nasze-dzialania", icon: Target },
  { name: "Aktualizacje", path: "/aktualizacje", icon: Bell },
  { name: "Bydgoszczanie", path: "/bydgoszczanie", icon: Users },
  { name: "Medycyna", path: "/medyczna", icon: HeartPulse },
];

const moreLinks = [
  { name: "Nekrologi", path: "/nekrolog", icon: Heart },
  { name: "Transport", path: "/rozklad-jazdy", icon: TramFront },
  { name: "Pogoda", path: "/pogoda", icon: CloudSun },
];

const allNavLinks = [...mainNavLinks, ...moreLinks];

function getActiveColor(pathname: string): string {
  const match = Object.keys(CATEGORY_COLORS).find(k => pathname === k || pathname.startsWith(k + "/"));
  return match ? CATEGORY_COLORS[match] : "bg-primary text-primary-foreground shadow-primary/30";
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isNightMode, setIsNightMode] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("lovebydgoszcz-theme");
    const shouldUseNight = savedTheme === "night";
    document.documentElement.classList.toggle("dark", shouldUseNight);
    setIsNightMode(shouldUseNight);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close "Więcej" dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [location.pathname]);

  const toggleTheme = () => {
    const nextIsNight = !isNightMode;
    setIsNightMode(nextIsNight);
    document.documentElement.classList.toggle("dark", nextIsNight);
    window.localStorage.setItem("lovebydgoszcz-theme", nextIsNight ? "night" : "day");
  };

  const goTo = (path: string) => {
    setMobileOpen(false);
    setMoreOpen(false);
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate(`/szukaj?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const isMoreActive = moreLinks.some(l => location.pathname === l.path || location.pathname.startsWith(l.path + "/"));

  return (
    <>
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className={`fixed top-0 left-0 right-0 z-[140] transition-all duration-300 ${
          isMobile ? "py-2" : scrolled ? "py-2" : "py-3"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-5 lg:px-8">
          {isMobile ? (
            /* ── MOBILE ─────────────────────────────────────────────── */
            <div className="mobile-topbar mx-auto max-w-md rounded-2xl border border-border/60 bg-card/96 px-3 py-2.5 shadow-lg backdrop-blur-xl">
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => goTo("/")}
                  className="flex min-w-0 items-center gap-2.5"
                >
                  <img src="/assets/logo-lovebydgoszcz.png" alt="Love Bydgoszcz" className="h-8 w-auto object-contain" />
                  <span className="truncate text-sm font-black text-foreground">Love Bydgoszcz</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setSearchOpen(!searchOpen)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted text-foreground transition-colors hover:bg-accent"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-transform duration-200 active:scale-95"
                  >
                    {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="relative mt-2.5">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        autoFocus
                        type="text"
                        placeholder="Szukaj..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleSearch}
                        className="h-10 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm text-foreground outline-none focus:border-primary"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            /* ── DESKTOP ─────────────────────────────────────────────── */
            <div
              className={`flex items-center gap-3 transition-all duration-300 ${
                scrolled
                  ? "rounded-2xl border border-border/50 bg-background/95 px-4 py-2.5 shadow-lg backdrop-blur-xl"
                  : "bg-transparent px-2 py-2"
              }`}
            >
              {/* Logo — always first */}
              <button
                onClick={() => goTo("/")}
                className="flex shrink-0 items-center group mr-1"
                aria-label="Love Bydgoszcz — strona główna"
              >
                <img
                  src="/assets/logo-lovebydgoszcz.png"
                  alt="Love Bydgoszcz"
                  className="h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </button>

              {/* Main nav links */}
              <nav className="hidden lg:flex items-center gap-1 flex-1 min-w-0 overflow-x-auto scrollbar-hide">
                {mainNavLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                  const activeColor = getActiveColor(link.path);
                  return (
                    <motion.button
                      key={link.name}
                      onClick={() => goTo(link.path)}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className={`relative flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-bold transition-all duration-200 ${
                        isActive
                          ? `${activeColor} shadow-md`
                          : "text-foreground/70 hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="whitespace-nowrap">{link.name}</span>
                      {isActive && (
                        <motion.div
                          layoutId="nav-active-indicator"
                          className="absolute inset-0 rounded-xl"
                          style={{ zIndex: -1 }}
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        />
                      )}
                    </motion.button>
                  );
                })}

                {/* Więcej dropdown */}
                <div ref={moreRef} className="relative">
                  <motion.button
                    onClick={() => setMoreOpen(!moreOpen)}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-bold transition-all duration-200 ${
                      isMoreActive
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "text-foreground/70 hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                    <span>Więcej</span>
                    <motion.div
                      animate={{ rotate: moreOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown className="h-3 w-3" />
                    </motion.div>
                  </motion.button>

                  <AnimatePresence>
                    {moreOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute top-full left-0 mt-2 w-48 rounded-2xl border border-border/60 bg-card/98 p-1.5 shadow-xl backdrop-blur-xl z-50"
                      >
                        {moreLinks.map((link) => {
                          const Icon = link.icon;
                          const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                          return (
                            <button
                              key={link.name}
                              onClick={() => goTo(link.path)}
                              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-150 ${
                                isActive
                                  ? "bg-primary text-primary-foreground"
                                  : "text-foreground hover:bg-muted"
                              }`}
                            >
                              <Icon className="h-4 w-4 shrink-0" />
                              {link.name}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </nav>

              {/* Right actions */}
              <div className="flex items-center gap-1.5 ml-auto shrink-0">
                <button
                  onClick={() => navigate("/rolka")}
                  className="hidden sm:flex items-center justify-center w-9 h-9 bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-xl hover:opacity-90 transition-all duration-200 hover:scale-105 active:scale-95 shadow-md"
                  aria-label="Rolki"
                >
                  <PlaySquare className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-muted transition-all duration-200 text-foreground"
                >
                  <Search className="w-4 w-4" />
                </button>
                <button
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className="lg:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-muted transition-colors text-foreground"
                >
                  {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {/* Desktop search overlay */}
          {!isMobile && searchOpen && (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-md"
                onClick={() => setSearchOpen(false)}
              >
                <motion.div
                  initial={{ scale: 0.92, opacity: 0, y: 16 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.92, opacity: 0, y: 16 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="relative w-full max-w-2xl px-4"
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
            </AnimatePresence>
          )}
        </div>

        {/* Mobile / tablet menu drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className={`overflow-hidden ${isMobile ? "mt-2" : "lg:hidden border-t border-border/50 bg-background/98 backdrop-blur-xl"}`}
            >
              <div className={isMobile ? "mx-auto max-w-md space-y-1.5 px-1 pb-2" : "px-4 py-3 space-y-1 max-w-7xl mx-auto"}>
                {allNavLinks.map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                  const activeColor = getActiveColor(link.path);
                  return (
                    <button
                      key={link.name}
                      onClick={() => goTo(link.path)}
                      className={`flex w-full items-center justify-between rounded-xl text-left transition-all duration-150 ${
                        isMobile
                          ? `border px-4 py-3 text-sm font-semibold shadow-sm ${isActive ? `${activeColor} border-transparent` : "border-border/50 bg-card/96 text-foreground"}`
                          : `px-4 py-2.5 text-sm font-semibold ${isActive ? `${activeColor} rounded-xl` : "text-foreground hover:bg-muted"}`
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" />
                        {link.name}
                      </span>
                      {isMobile && <ChevronRight className="h-4 w-4 opacity-40" />}
                    </button>
                  );
                })}
                <button
                  onClick={() => { navigate("/rolka"); setMobileOpen(false); }}
                  className={`w-full flex items-center gap-3 rounded-xl ${
                    isMobile
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 px-4 py-3 text-sm font-bold text-white"
                      : "px-4 py-2.5 text-sm font-bold text-purple-600 hover:bg-purple-50"
                  }`}
                >
                  <PlaySquare className="w-4 h-4" />
                  Rolki
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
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