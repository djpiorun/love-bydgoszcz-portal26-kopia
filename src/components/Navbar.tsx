import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Bell, User, Menu, X, Heart, ChevronDown, Sun, Cloud, CloudRain, Flame, PlaySquare } from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";

const navLinks = [
  { label: "Miasto", href: "/kategoria/miasto" },
  { label: "Rozrywka", href: "/kategoria/rozrywka" },
  { label: "Kultura", href: "/kategoria/kultura" },
  { label: "Biznes", href: "/kategoria/biznes" },
  { label: "Gastronomia", href: "/kategoria/gastronomia" },
  { label: "Wydarzenia", href: "/#wydarzenia" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [weather, setWeather] = useState<{ temp: number; icon: React.ReactNode } | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const getWeather = useAction(api.weather.get);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    async function fetchWeather() {
      try {
        const data = await getWeather({});
        if (data && data.weather && data.weather.current) {
          const temp = Math.round(data.weather.current.temperature_2m);
          const code = data.weather.current.weather_code;
          let icon = <Cloud className="w-4 h-4 text-slate-400" />;
          if (code <= 1) icon = <Sun className="w-4 h-4 text-amber-500" />;
          else if (code <= 3) icon = <Cloud className="w-4 h-4 text-slate-400" />;
          else if (code >= 51 && code <= 67) icon = <CloudRain className="w-4 h-4 text-blue-500" />;
          else if (code >= 71) icon = <CloudRain className="w-4 h-4 text-blue-600" />;
          
          setWeather({ temp, icon });
        }
      } catch (error) {
        console.error("Weather fetch error:", error);
      }
    }
    fetchWeather();
  }, [getWeather]);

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
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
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
                src="https://harmless-tapir-303.convex.cloud/api/storage/cd54c74b-558d-4476-b3db-910294e2c544" 
                alt="Love Bydgoszcz" 
                className="h-12 w-auto object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </button>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-2">
              {navLinks.map((link) => (
                <button
                  key={link.label}
                  onClick={() => scrollTo(link.href)}
                  className="px-4 py-2 text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-full transition-all"
                >
                  {link.label}
                </button>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              {/* Weather mini */}
              {weather && (
                <div className="hidden md:flex items-center gap-2 bg-background/50 backdrop-blur-md border border-border text-foreground text-xs font-bold px-4 py-2 rounded-full shadow-sm">
                  {weather.icon}
                  <span>{weather.temp}°C</span>
                </div>
              )}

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

              {/* User */}
              <button
                onClick={() => navigate(isAuthenticated ? "/" : "/auth")}
                className="hidden sm:flex items-center gap-2 bg-foreground text-background text-sm font-bold px-5 py-2.5 rounded-full hover:bg-foreground/90 transition-transform hover:scale-105 active:scale-95"
              >
                <User className="w-4 h-4" />
                {isAuthenticated ? "Profil" : "Dołącz"}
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
                {navLinks.map((link) => (
                  <button
                    key={link.label}
                    onClick={() => scrollTo(link.href)}
                    className="w-full text-left px-4 py-3 text-sm font-medium text-foreground hover:bg-muted rounded-xl transition-colors"
                  >
                    {link.label}
                  </button>
                ))}
                <button
                  onClick={() => { navigate("/rolka"); setMobileOpen(false); }}
                  className="w-full flex items-center gap-2 px-4 py-3 text-sm font-bold text-purple-600 hover:bg-purple-50 rounded-xl transition-colors"
                >
                  <PlaySquare className="w-4 h-4" />
                  Rolki
                </button>
                <div className="pt-2 border-t border-border mt-2">
                  <button
                    onClick={() => { navigate(isAuthenticated ? "/" : "/auth"); setMobileOpen(false); }}
                    className="w-full flex items-center gap-2 bg-primary text-primary-foreground text-sm font-semibold px-4 py-3 rounded-xl hover:bg-primary/90 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    {isAuthenticated ? "Moje konto" : "Zaloguj się"}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}