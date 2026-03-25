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
  Sun,
  Moon,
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
  const [isNightMode, setIsNightMode] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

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

  const toggleTheme = () => {
    const nextIsNight = !isNightMode;
    setIsNightMode(nextIsNight);
    document.documentElement.classList.toggle("dark", nextIsNight);
    window.localStorage.setItem(
      "lovebydgoszcz-theme",
      nextIsNight ? "night" : "day",
    );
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
          <div className="flex items-start justify-between gap-2">
            <div className={`min-w-0 flex-1 flex items-center justify-between transition-all duration-500 ${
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

                {/* Mobile theme toggle */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={isNightMode ? "Przełącz na tryb dzienny" : "Przełącz na tryb nocny"}
                  aria-pressed={isNightMode}
                  className="group relative flex h-8 items-center rounded-full border border-border/70 bg-card/90 px-1 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-md dark:border-primary/15 dark:bg-card/80 dark:shadow-[0_18px_35px_-24px_rgba(0,0,0,0.9)] lg:hidden"
                >
                  <div
                    className={`absolute top-1 h-6 w-6 rounded-full bg-primary/12 transition-transform duration-300 dark:bg-primary/20 ${
                      isNightMode ? "translate-x-6" : "translate-x-0"
                    }`}
                  />
                  <span className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full transition-colors duration-300 ${
                    !isNightMode ? "text-primary" : "text-muted-foreground"
                  }`}>
                    <Sun className="h-3.5 w-3.5" />
                  </span>
                  <span className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full transition-colors duration-300 ${
                    isNightMode ? "text-primary" : "text-muted-foreground"
                  }`}>
                    <Moon className="h-3.5 w-3.5" />
                  </span>
                  <span className="sr-only">Przełącznik dzień / noc</span>
                </button>

                {/* Mobile menu */}
                <button
                  onClick={() => setMobileOpen(!mobileOpen)}
                  className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
                >
                  {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isNightMode ? "Przełącz na tryb dzienny" : "Przełącz na tryb nocny"}
              aria-pressed={isNightMode}
              className="hidden lg:flex group relative h-9 items-center rounded-full border border-border/70 bg-card/85 px-1 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-primary/30 hover:shadow-md dark:border-primary/15 dark:bg-card/72 dark:shadow-[0_18px_35px_-24px_rgba(0,0,0,0.9)]"
            >
              <div
                className={`absolute top-1 h-7 w-7 rounded-full bg-primary/12 transition-transform duration-300 dark:bg-primary/20 ${
                  isNightMode ? "translate-x-7" : "translate-x-0"
                }`}
              />
              <span className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-300 ${
                !isNightMode ? "text-primary" : "text-muted-foreground"
              }`}>
                <Sun className="h-3.5 w-3.5" />
              </span>
              <span className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-300 ${
                isNightMode ? "text-primary" : "text-muted-foreground"
              }`}>
                <Moon className="h-3.5 w-3.5" />
              </span>
              <span className="sr-only">Przełącznik dzień / noc</span>
            </button>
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