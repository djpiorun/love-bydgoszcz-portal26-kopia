import { useState, useEffect } from "react";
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
  SunMedium,
  MoonStar,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router";

const navLinks = [
  { name: "Wiadomości", path: "/miasto", icon: Newspaper },
  { name: "Aktualizacje", path: "/aktualizacje", icon: Bell },
  { name: "Bydgoszczanie", path: "/bydgoszczanie", icon: Users },
  { name: "Medycyna", path: "/medyczna", icon: HeartPulse },
  { name: "Nekrologi", path: "/nekrolog", icon: Heart },
  { name: "Transport", path: "/rozklad-jazdy", icon: TramFront },
  { name: "Pogoda", path: "/pogoda", icon: CloudSun },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    const storedTheme = window.localStorage.getItem("portal-theme");
    const shouldUseDark = storedTheme === "night";

    root.classList.toggle("dark", shouldUseDark);
    setIsDarkMode(shouldUseDark);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleTheme = () => {
    const nextIsDark = !isDarkMode;
    const root = document.documentElement;

    root.classList.toggle("dark", nextIsDark);
    window.localStorage.setItem("portal-theme", nextIsDark ? "night" : "day");
    setIsDarkMode(nextIsDark);
  };

  const scrollTo = (href: string) => {
    setMobileOpen(false);
    if (href.startsWith("/#")) {
      if (location.pathname !== "/") {
        navigate(href);
      } else {
        const id = href.replace("/#", "");
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      navigate(href);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate(`/szukaj?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className={`fixed top-0 left-0 right-0 z-[140] transition-all duration-500 ${
          scrolled ? "py-3" : "py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`flex items-center justify-between transition-all duration-500 ${
            scrolled 
              ? "glass rounded-full px-6 py-3 shadow-xl shadow-black/5" 
              : "bg-transparent px-2 py-2"
          }`}>
            {/* Logo */}
            <button
              onClick={() => {
                if (location.pathname !== "/") {
                  navigate("/");
                } else {
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className="flex items-center group"
            >
              <img
                src="/logo-love-bydgoszcz.png"
                alt="Love Bydgoszcz"
                className="h-12 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </button>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-2">
              <button
                onClick={() => navigate("/")}
                aria-label="Love Bydgoszcz - strona główna"
                className="mr-2 flex items-center transition-transform duration-300 hover:scale-110 hover:-translate-y-0.5"
              >
                <img
                  src="/logo-love-bydgoszcz.png"
                  alt="Love Bydgoszcz"
                  className="h-6 w-auto object-contain drop-shadow-[0_4px_10px_rgba(15,23,42,0.12)] transition-transform duration-300"
                />
              </button>
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <button
                    key={link.name}
                    onClick={() => scrollTo(link.path)}
                    className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-all hover:bg-muted/50 hover:text-foreground"
                  >
                    <Icon className="h-4 w-4" />
                    {link.name}
                  </button>
                );
              })}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDarkMode ? "Przełącz na tryb dzienny" : "Przełącz na tryb nocny"}
                aria-pressed={isDarkMode}
                className="group relative hidden h-10 items-center gap-2 overflow-hidden rounded-full border border-white/50 bg-white/80 px-2 py-1 text-[11px] font-black uppercase tracking-[0.22em] text-slate-700 shadow-lg shadow-slate-900/5 backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-900/10 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-100 sm:flex"
              >
                <span className="absolute inset-0 bg-[linear-gradient(135deg,rgba(250,204,21,0.18),rgba(255,255,255,0)_46%,rgba(14,165,233,0.14))] dark:bg-[linear-gradient(135deg,rgba(251,191,36,0.08),rgba(15,23,42,0)_38%,rgba(236,72,153,0.16))]" />
                <span className="relative z-10 flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <SunMedium className={`h-3.5 w-3.5 transition-colors ${!isDarkMode ? "text-amber-500" : ""}`} />
                  Dzień
                </span>
                <span className="relative h-5 w-9 rounded-full bg-slate-200/90 transition-colors dark:bg-slate-800">
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all dark:bg-slate-200 ${
                      isDarkMode ? "left-4.5" : "left-0.5"
                    }`}
                  />
                </span>
                <span className="relative z-10 flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <MoonStar className={`h-3.5 w-3.5 transition-colors ${isDarkMode ? "text-fuchsia-400" : ""}`} />
                  Noc
                </span>
              </button>

              {/* Reels */}
              <button
                onClick={() => navigate("/rolka")}
                className="hidden sm:flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-bold px-4 py-2 rounded-full hover:opacity-90 transition-transform hover:scale-105 active:scale-95 shadow-sm"
              >
                <PlaySquare className="w-4 h-4" />
                Rolki
              </button>

              {/* Search */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors text-foreground"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Mobile menu */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDarkMode ? "Przełącz na tryb dzienny" : "Przełącz na tryb nocny"}
                className="sm:hidden w-10 h-10 flex items-center justify-center rounded-full border border-white/40 bg-white/70 text-foreground shadow-sm backdrop-blur-xl transition-colors hover:bg-white dark:border-white/10 dark:bg-slate-950/70"
              >
                {isDarkMode ? <MoonStar className="w-4 h-4 text-fuchsia-400" /> : <SunMedium className="w-4 h-4 text-amber-500" />}
              </button>
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Search bar */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden pb-3"
              >
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    autoFocus
                    type="text"
                    placeholder="Szukaj artykułów, wydarzeń, miejsc... (wciśnij Enter)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={handleSearch}
                    className="w-full pl-10 pr-4 py-2.5 bg-muted rounded-xl text-sm border border-border focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden overflow-hidden border-t border-border bg-background"
            >
              <div className="px-4 py-4 space-y-1">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <button
                      key={link.name}
                      onClick={() => scrollTo(link.path)}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      {link.name}
                    </button>
                  );
                })}
                <button
                  onClick={() => { navigate("/rolka"); setMobileOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-3 text-sm font-bold text-purple-600 hover:bg-purple-50 rounded-xl transition-colors"
                >
                  <PlaySquare className="w-4 h-4" />
                  Rolki
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
