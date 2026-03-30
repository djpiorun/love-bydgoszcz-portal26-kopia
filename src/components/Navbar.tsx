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
  ChevronRight,
  Trophy,
  Building2,
  HardHat,
  Target,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { useIsMobile } from "@/hooks/use-mobile";

const navLinks = [
  { name: "Wiadomości", path: "/miasto", icon: Newspaper },
  { name: "Sport", path: "/sport", icon: Trophy },
  { name: "Polityka", path: "/polityka", icon: Building2 },
  { name: "Inwestycje", path: "/inwestycje", icon: HardHat },
  { name: "Nasze Działania", path: "/nasze-dzialania", icon: Target },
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
          isMobile ? "py-3" : scrolled ? "py-3" : "py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {isMobile ? (
            <div className="mobile-topbar mx-auto max-w-md rounded-[1.75rem] border border-border/60 bg-card/95 px-4 py-3 shadow-lg backdrop-blur-xl">
              <div className="flex items-center justify-between gap-3">
                <button
                  onClick={() => {
                    if (location.pathname !== "/") {
                      navigate("/");
                    } else {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className="flex min-w-0 items-center gap-3 text-left"
                >
                  <img
                    src="/logo-love-bydgoszcz.png"
                    alt="Love Bydgoszcz"
                    className="h-10 w-auto object-contain"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-foreground">Love Bydgoszcz</p>
                    <p className="truncate text-xs text-muted-foreground">
                      Miejski portal w wersji mobilnej
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setSearchOpen(!searchOpen)}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-foreground transition-colors hover:bg-accent"
                    aria-label="Otwórz wyszukiwarkę"
                  >
                    <Search className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground transition-transform duration-200 active:scale-95"
                    aria-label={mobileOpen ? "Zamknij menu" : "Otwórz menu"}
                  >
                    {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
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
                    <div className="relative mt-3">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        autoFocus
                        type="text"
                        placeholder="Szukaj artykułów i wydarzeń"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleSearch}
                        className="h-12 w-full rounded-2xl border border-border bg-background pl-11 pr-4 text-sm text-foreground outline-none transition-colors focus:border-primary"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-start justify-between gap-2">
              <div
                className={`min-w-0 flex-1 flex items-center justify-between transition-all duration-500 ${
                  scrolled
                    ? "glass rounded-full px-7 py-3.5 shadow-[0_8px_32px_-8px_rgba(15,23,42,0.15)]"
                    : "bg-transparent px-2 py-2"
                }`}
              >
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
                    className="h-12 w-auto object-contain group-hover:scale-105 transition-transform duration-400"
                  />
                </button>

                <nav className="hidden lg:flex items-center gap-2">
                  <button
                    onClick={() => navigate("/")}
                    aria-label="Love Bydgoszcz - strona główna"
                    className="mr-2 flex items-center transition-transform duration-300 hover:scale-110 hover:-translate-y-0.5"
                  >
                    <img
                      src="/logo-love-bydgoszcz.png"
                      alt="Love Bydgoszcz"
                      className="h-6 w-auto object-contain drop-shadow-[0_4px_12px_rgba(15,23,42,0.14)] transition-transform duration-400"
                    />
                  </button>
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname === link.path;
                    return (
                      <button
                        key={link.name}
                        onClick={() => scrollTo(link.path)}
                        className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-all duration-300 ${
                          isActive
                            ? 'bg-primary text-primary-foreground shadow-md'
                            : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground hover:shadow-sm'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {link.name}
                      </button>
                    );
                  })}
                </nav>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate("/rolka")}
                    className="hidden sm:flex items-center justify-center w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-full hover:opacity-90 transition-all duration-300 hover:scale-110 hover:shadow-lg active:scale-95 shadow-md"
                    aria-label="Rolki"
                  >
                    <PlaySquare className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => setSearchOpen(!searchOpen)}
                    className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-all duration-300 text-foreground hover:shadow-sm"
                  >
                    <Search className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="lg:hidden w-10 h-10 flex items-center justify-center rounded-full hover:bg-muted transition-colors"
                  >
                    {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {!isMobile && searchOpen && (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 backdrop-blur-md"
                onClick={() => setSearchOpen(false)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.9, opacity: 0, y: 20 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="relative w-full max-w-2xl px-4"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground" />
                    <input
                      autoFocus
                      type="text"
                      placeholder="Szukaj artykułów, wydarzeń, miejsc... (wciśnij Enter)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={handleSearch}
                      className="w-full pl-16 pr-6 py-5 bg-card rounded-2xl text-lg border-2 border-border focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-300 shadow-2xl"
                    />
                    <button
                      onClick={() => setSearchOpen(false)}
                      className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center justify-center w-8 h-8 rounded-full hover:bg-muted transition-colors"
                      aria-label="Zamknij wyszukiwarkę"
                    >
                      <X className="w-5 h-5 text-muted-foreground" />
                    </button>
                  </div>
                  <p className="mt-3 text-center text-sm text-muted-foreground">Wciśnij <kbd className="px-2 py-1 rounded bg-muted font-mono text-xs">Enter</kbd> aby wyszukać</p>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className={`overflow-hidden ${isMobile ? "mt-3" : "lg:hidden border-t border-border bg-background"}`}
            >
              <div className={isMobile ? "mx-auto max-w-md space-y-2 px-1" : "px-4 py-4 space-y-1"}>
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <button
                      key={link.name}
                      onClick={() => scrollTo(link.path)}
                      className={`flex w-full items-center justify-between rounded-2xl text-left transition-colors ${
                        isMobile
                          ? "border border-border/60 bg-card/96 px-4 py-3.5 text-sm font-semibold text-foreground shadow-sm"
                          : "px-4 py-3 text-sm font-medium text-foreground hover:bg-muted"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 text-muted-foreground" />
                        {link.name}
                      </span>
                      {isMobile ? <ChevronRight className="h-4 w-4 text-muted-foreground" /> : null}
                    </button>
                  );
                })}
                <button
                  onClick={() => {
                    navigate("/rolka");
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 rounded-2xl ${
                    isMobile
                      ? "bg-primary px-4 py-3.5 text-sm font-bold text-primary-foreground"
                      : "px-4 py-3 text-sm font-bold text-purple-600 hover:bg-purple-50"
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

      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isNightMode ? "Przełącz na tryb dzienny" : "Przełącz na tryb nocny"}
        aria-pressed={isNightMode}
        className={`fixed z-[170] group flex items-center rounded-full border border-border/75 bg-card/92 px-1 shadow-md backdrop-blur-md transition-all duration-300 hover:border-primary/35 hover:shadow-lg dark:border-primary/18 dark:bg-card/80 dark:shadow-[0_12px_32px_-16px_rgba(0,0,0,0.8)] ${
          isMobile ? "right-4 top-[4.75rem] h-9" : "right-4 top-4 h-9 sm:right-6 sm:top-5"
        }`}
      >
        <div
          className={`absolute top-1 h-7 w-7 rounded-full bg-primary/12 transition-transform duration-300 dark:bg-primary/20 ${
            isNightMode ? "translate-x-7" : "translate-x-0"
          }`}
        />
        <span
          className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-300 ${
            !isNightMode ? "text-primary" : "text-muted-foreground"
          }`}
        >
          <Sun className="h-3.5 w-3.5" />
        </span>
        <span
          className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-300 ${
            isNightMode ? "text-primary" : "text-muted-foreground"
          }`}
        >
          <Moon className="h-3.5 w-3.5" />
        </span>
        <span className="sr-only">Przełącznik dzień / noc</span>
      </button>
    </>
  );
}
