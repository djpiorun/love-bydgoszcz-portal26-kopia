import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Newspaper, Bell, Users, Heart, TramFront, CloudSun, HeartPulse,
  PlaySquare, Search, Menu, X, Sun, Moon, ChevronDown, Trophy,
  Building2, HardHat, Target, MoreHorizontal, Mail, Phone, MapPin,
  Utensils, Music, Laugh, Briefcase, LucideIcon,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router";
import { useIsMobile } from "@/hooks/use-mobile";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

// ── Icon resolver ────────────────────────────────────────────────────────────
const ICON_MAP: Record<string, LucideIcon> = {
  Newspaper, Bell, Users, Heart, TramFront, CloudSun, HeartPulse,
  Trophy, Building2, HardHat, Target, Mail, Phone, MapPin,
  Utensils, Music, Laugh, Briefcase, MoreHorizontal, ChevronDown,
};
function resolveIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? Newspaper;
}

// ── Category active colors ───────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, { active: string; dot: string }> = {
  "/sport":           { active: "bg-blue-600 text-white",    dot: "bg-blue-500" },
  "/polityka":        { active: "bg-slate-700 text-white",   dot: "bg-slate-500" },
  "/inwestycje":      { active: "bg-orange-600 text-white",  dot: "bg-orange-500" },
  "/nasze-dzialania": { active: "bg-emerald-600 text-white", dot: "bg-emerald-500" },
  "/nasze_dzialania": { active: "bg-emerald-600 text-white", dot: "bg-emerald-500" },
  "/medyczna":        { active: "bg-teal-600 text-white",    dot: "bg-teal-500" },
  "/kontakt":         { active: "bg-rose-600 text-white",    dot: "bg-rose-500" },
  "/kultura":         { active: "bg-violet-600 text-white",  dot: "bg-violet-500" },
  "/gastronomia":     { active: "bg-amber-600 text-white",   dot: "bg-amber-500" },
  "/rozrywka":        { active: "bg-pink-600 text-white",    dot: "bg-pink-500" },
  "/biznes":          { active: "bg-cyan-700 text-white",    dot: "bg-cyan-600" },
};
const DEFAULT_ACTIVE = { active: "bg-primary text-primary-foreground", dot: "bg-primary" };

function getActiveCfg(pathname: string) {
  const match = Object.keys(CATEGORY_COLORS).find(
    k => pathname === k || pathname.startsWith(k + "/")
  );
  return match ? CATEGORY_COLORS[match] : DEFAULT_ACTIVE;
}

// ── Static data ───────────────────────────────────────────────────────────────
type StaticItem = { name: string; path: string; icon: LucideIcon; tooltip?: string; desc?: string; showWhenScrolled?: boolean };

// ALL main items — shown in expanded two-row mode at top of page
const STATIC_MAIN_ALL: StaticItem[] = [
  { name: "Wiadomości",      path: "/miasto",          icon: Newspaper,  tooltip: "Najnowsze miejskie informacje",         showWhenScrolled: true },
  { name: "Rozrywka",        path: "/rozrywka",        icon: Laugh,      tooltip: "Czas wolny i atrakcje",                showWhenScrolled: false },
  { name: "Kultura",         path: "/kultura",         icon: Music,      tooltip: "Wydarzenia, sztuka i lokalne życie",   showWhenScrolled: true },
  { name: "Gastronomia",     path: "/gastronomia",     icon: Utensils,   tooltip: "Kuchnia bydgoska w jednym miejscu",    showWhenScrolled: false },
  { name: "Medycyna",        path: "/medyczna",        icon: HeartPulse, tooltip: "Zdrowie i medycyna w mieście",         showWhenScrolled: false },
  { name: "Biznes",          path: "/biznes",          icon: Briefcase,  tooltip: "Lokalna gospodarka i przedsiębiorczość", showWhenScrolled: false },
  { name: "Sport",           path: "/sport",           icon: Trophy,     tooltip: "Miejska kultura sportu i wyniki",      showWhenScrolled: true },
  { name: "Inwestycje",      path: "/inwestycje",      icon: HardHat,    tooltip: "Rozwój miasta i najważniejsze zmiany", showWhenScrolled: true },
  { name: "Polityka",        path: "/polityka",        icon: Building2,  tooltip: "Sprawy miasta, decyzje i ludzie",      showWhenScrolled: true },
];

const STATIC_MORE: StaticItem[] = [
  { name: "Nasze Działania", path: "/nasze-dzialania", icon: Target,     desc: "To, co robimy lokalnie" },
  { name: "Bydgoszczanie",   path: "/bydgoszczanie",   icon: Users,      desc: "Ludzie i społeczność" },
  { name: "Aktualizacje",    path: "/aktualizacje",    icon: Bell,       desc: "Bieżące aktualizacje" },
  { name: "Nekrologi",       path: "/nekrolog",        icon: Heart,      desc: "Strefa Pamięci" },
  { name: "Transport",       path: "/rozklad-jazdy",   icon: TramFront,  desc: "Rozkład jazdy MZK" },
  { name: "Pogoda",          path: "/pogoda",          icon: CloudSun,   desc: "Aktualna pogoda" },
];

const STATIC_KONTAKT: StaticItem[] = [
  { name: "Napisz do nas", path: "/kontakt", icon: Mail, desc: "Formularz kontaktowy" },
];

// ── Tooltip component ────────────────────────────────────────────────────────
function NavTooltip({ text, anchorRef }: { text: string; anchorRef: React.RefObject<HTMLDivElement | null> }) {
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useEffect(() => {
    const update = () => {
      if (!anchorRef.current) return;
      const rect = anchorRef.current.getBoundingClientRect();
      setPos({ left: rect.left + rect.width / 2, top: rect.bottom + 6 });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [anchorRef]);

  if (!pos) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 4, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.94 }}
      transition={{ duration: 0.13, ease: "easeOut" }}
      className="fixed z-[200] pointer-events-none"
      style={{ left: pos.left, top: pos.top, transform: "translateX(-50%)" }}
    >
      <div className="relative whitespace-nowrap rounded-xl border border-border/60 bg-card px-3 py-1.5 text-[11px] font-semibold text-foreground shadow-lg backdrop-blur-sm">
        {text}
        <div
          className="absolute -top-[5px] left-1/2 -translate-x-1/2 h-2.5 w-2.5 rotate-45 bg-card border-l border-t border-border/60"
          style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }}
        />
      </div>
    </motion.div>
  );
}

// ── NavBtn ───────────────────────────────────────────────────────────────────
function NavBtn({
  link,
  isActive,
  onClick,
  compact = false,
}: {
  link: StaticItem;
  isActive: boolean;
  onClick: () => void;
  compact?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const cfg = getActiveCfg(link.path);
  const Icon = link.icon;

  return (
    <div
      ref={ref}
      className="relative shrink-0"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.button
        onClick={onClick}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        className={`flex items-center gap-1.5 rounded-xl transition-all duration-200 ${
          compact ? "px-2.5 py-1 text-[11.5px]" : "px-3 py-1.5 text-[12.5px]"
        } font-bold ${
          isActive
            ? `${cfg.active} shadow-sm`
            : "text-foreground/65 hover:bg-muted/70 hover:text-foreground"
        }`}
      >
        <Icon className={`shrink-0 ${compact ? "h-3 w-3" : "h-3.5 w-3.5"}`} />
        <span className="whitespace-nowrap">{link.name}</span>
      </motion.button>
      <AnimatePresence>
        {hovered && link.tooltip && !isActive && (
          <NavTooltip text={link.tooltip} anchorRef={ref} />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── DropdownPanel ────────────────────────────────────────────────────────────
function DropdownPanel({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={`absolute top-full mt-2 rounded-2xl border border-border/60 bg-card p-1.5 shadow-2xl backdrop-blur-xl z-[160] ${
        align === "right" ? "right-0" : "left-0"
      }`}
    >
      {children}
    </motion.div>
  );
}

// ── DropdownItem ─────────────────────────────────────────────────────────────
function DropdownItem({
  icon: Icon,
  name,
  desc,
  isActive,
  activeClass,
  onClick,
}: {
  icon: LucideIcon;
  name: string;
  desc?: string;
  isActive: boolean;
  activeClass?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-150 ${
        isActive
          ? `${activeClass ?? "bg-primary text-primary-foreground"}`
          : "text-foreground hover:bg-muted"
      }`}
    >
      <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
        isActive ? "bg-white/20" : "bg-muted group-hover:bg-background"
      }`}>
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="text-left">
        <div className="font-semibold leading-tight">{name}</div>
        {desc && (
          <div className={`text-[11px] mt-0.5 leading-tight ${isActive ? "opacity-70" : "text-muted-foreground"}`}>
            {desc}
          </div>
        )}
      </div>
    </button>
  );
}

// ── Main Navbar ──────────────────────────────────────────────────────────────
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

  // ── Convex data ────────────────────────────────────────────────────────────
  const menuData = useQuery(api.menuItems.list);

  // Build nav arrays from Convex or static fallback
  const rawMain = menuData?.filter(i => i.placement === "main" && i.isActive).sort((a, b) => a.order - b.order) ?? [];
  const hasConvexData = menuData !== undefined && rawMain.length > 0;

  // ALL main items (for expanded two-row top nav)
  const allMainLinks: StaticItem[] = hasConvexData
    ? rawMain.map(i => ({ name: i.label, path: i.path, icon: resolveIcon(i.icon), tooltip: i.tooltip, showWhenScrolled: i.showWhenScrolled ?? false }))
    : STATIC_MAIN_ALL;

  // Compact items (for scrolled single-row nav) — only showWhenScrolled: true
  const compactMainLinks: StaticItem[] = allMainLinks.filter(i => i.showWhenScrolled !== false);

  const moreLinks: StaticItem[] = hasConvexData
    ? (menuData?.filter(i => i.placement === "more" && i.isActive).sort((a, b) => a.order - b.order).map(i => ({ name: i.label, path: i.path, icon: resolveIcon(i.icon), tooltip: i.tooltip, desc: i.tooltip })) ?? STATIC_MORE)
    : STATIC_MORE;

  const kontaktLinks: StaticItem[] = hasConvexData
    ? (menuData?.filter(i => i.placement === "kontakt" && i.isActive).sort((a, b) => a.order - b.order).map(i => ({ name: i.label, path: i.path, icon: resolveIcon(i.icon), tooltip: i.tooltip, desc: i.tooltip })) ?? STATIC_KONTAKT)
    : STATIC_KONTAKT;

  // Current nav links based on scroll state
  const mainNavLinks = scrolled ? compactMainLinks : allMainLinks;

  // All links for mobile drawer
  const allLinks: StaticItem[] = [
    ...allMainLinks,
    ...moreLinks,
    { name: "Kontakt", path: "/kontakt", icon: Mail },
  ];

  // ── Effects ────────────────────────────────────────────────────────────────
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

  const toggleTheme = useCallback(() => {
    const next = !isNightMode;
    setIsNightMode(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("lovebydgoszcz-theme", next ? "night" : "day");
  }, [isNightMode]);

  const goTo = useCallback((path: string) => {
    setMobileOpen(false); setMoreOpen(false); setKontaktOpen(false);
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [navigate]);

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate(`/szukaj?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false); setSearchQuery("");
    }
  };

  const isMoreActive = moreLinks.some(l => location.pathname === l.path || location.pathname.startsWith(l.path + "/"));
  const isKontaktActive = location.pathname === "/kontakt";

  const navBg = scrolled
    ? "bg-background/96 border-border/40 shadow-[0_4px_28px_-4px_rgba(0,0,0,0.10)]"
    : "bg-background/80 border-border/30 shadow-sm";

  // ── Expanded two-row layout (top of page) ─────────────────────────────────
  // Split all main links into two rows: first row has ceil(n/2), second row has floor(n/2)
  const expandedRow1 = allMainLinks.slice(0, Math.ceil(allMainLinks.length / 2));
  const expandedRow2 = allMainLinks.slice(Math.ceil(allMainLinks.length / 2));

  // Dropdown controls (shared between expanded and compact)
  const dropdownControls = (
    <>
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
          className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[12px] font-bold transition-all duration-200 ${
            isMoreActive || moreOpen
              ? "bg-muted text-foreground"
              : "text-foreground/65 hover:bg-muted/70 hover:text-foreground"
          }`}
        >
          <MoreHorizontal className="h-3.5 w-3.5 shrink-0" />
          <span className="whitespace-nowrap">Więcej</span>
          <motion.span animate={{ rotate: moreOpen ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex items-center">
            <ChevronDown className="h-3 w-3" />
          </motion.span>
        </motion.button>
        <AnimatePresence>
          {moreOpen && (
            <DropdownPanel align="left">
              <div className="w-[22rem] grid grid-cols-2 gap-0.5">
                {moreLinks.map((link) => (
                  <DropdownItem
                    key={link.path}
                    icon={link.icon}
                    name={link.name}
                    desc={link.desc}
                    isActive={location.pathname === link.path || location.pathname.startsWith(link.path + "/")}
                    onClick={() => goTo(link.path)}
                  />
                ))}
              </div>
            </DropdownPanel>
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
          className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[12px] font-bold transition-all duration-200 ${
            isKontaktActive || kontaktOpen
              ? "bg-rose-600 text-white shadow-sm"
              : "text-foreground/65 hover:bg-muted/70 hover:text-foreground"
          }`}
        >
          <Mail className="h-3.5 w-3.5 shrink-0" />
          <span className="whitespace-nowrap">Kontakt</span>
          <motion.span animate={{ rotate: kontaktOpen ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex items-center">
            <ChevronDown className="h-3 w-3" />
          </motion.span>
        </motion.button>
        <AnimatePresence>
          {kontaktOpen && (
            <DropdownPanel align="right">
              <div className="w-56">
                {kontaktLinks.map((link) => (
                  <DropdownItem
                    key={link.path}
                    icon={link.icon}
                    name={link.name}
                    desc={link.desc}
                    isActive={location.pathname === link.path || location.pathname.startsWith(link.path + "/")}
                    activeClass="bg-rose-600 text-white"
                    onClick={() => goTo(link.path)}
                  />
                ))}
                <div className="mx-3 my-1.5 border-t border-border/40" />
                <div className="px-3 py-2 space-y-1.5">
                  <a href="mailto:redakcja@lovebydgoszcz.pl" className="flex items-center gap-2 text-[11px] text-muted-foreground hover:text-foreground transition-colors">
                    <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>redakcja@lovebydgoszcz.pl</span>
                  </a>
                </div>
              </div>
            </DropdownPanel>
          )}
        </AnimatePresence>
      </div>
    </>
  );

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
            <AnimatePresence mode="wait">
              {!scrolled ? (
                /* ── EXPANDED: two-row layout ── */
                <motion.div
                  key="expanded"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className={`rounded-2xl border px-4 py-2.5 backdrop-blur-xl transition-all duration-300 ${navBg}`}
                >
                  {/* Row 1: Logo + first half of links + utility buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => goTo("/")}
                      className="flex shrink-0 items-center group mr-1"
                      aria-label="Love Bydgoszcz — strona główna"
                    >
                      <img
                        src="/logo-love-bydgoszcz.png"
                        alt="Love Bydgoszcz"
                        className="h-7 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </button>
                    <div className="h-5 w-px bg-border/50 shrink-0" />
                    <nav className="hidden lg:flex items-center gap-0.5 flex-1 min-w-0">
                      {expandedRow1.map((link) => {
                        const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                        return <NavBtn key={link.path} link={link} isActive={isActive} onClick={() => goTo(link.path)} />;
                      })}
                    </nav>
                    {/* Utility buttons */}
                    <div className="flex items-center gap-1 ml-auto shrink-0">
                      <motion.button onClick={() => setSearchOpen(v => !v)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-foreground/60 hover:bg-muted/70 transition-all" aria-label="Szukaj">
                        <Search className="h-4 w-4" />
                      </motion.button>
                      <motion.button onClick={toggleTheme} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-foreground/60 hover:bg-muted/70 transition-all">
                        {isNightMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                      </motion.button>
                      <motion.button
                        onClick={() => goTo("/rolka")}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm"
                      >
                        <PlaySquare className="h-3.5 w-3.5" />
                        <span className="hidden xl:inline">Rolki</span>
                      </motion.button>
                    </div>
                  </div>
                  {/* Row 2: second half of links + dropdowns — centered */}
                  {expandedRow2.length > 0 && (
                    <div className="hidden lg:flex items-center justify-center gap-0.5 mt-1.5 pt-1.5 border-t border-border/20">
                      {expandedRow2.map((link) => {
                        const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                        return <NavBtn key={link.path} link={link} isActive={isActive} onClick={() => goTo(link.path)} />;
                      })}
                      {dropdownControls}
                    </div>
                  )}
                </motion.div>
              ) : (
                /* ── COMPACT: single-row scrolled layout ── */
                <motion.div
                  key="compact"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className={`flex items-center gap-2 rounded-2xl border px-3 py-2 backdrop-blur-xl transition-all duration-300 ${navBg}`}
                >
                  <button
                    onClick={() => goTo("/")}
                    className="flex shrink-0 items-center group mr-1"
                    aria-label="Love Bydgoszcz — strona główna"
                  >
                    <img
                      src="/logo-love-bydgoszcz.png"
                      alt="Love Bydgoszcz"
                      className="h-7 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                    />
                  </button>
                  <div className="h-5 w-px bg-border/50 shrink-0" />
                  <nav className="hidden lg:flex items-center gap-0.5 flex-1 min-w-0">
                    {mainNavLinks.map((link) => {
                      const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                      return <NavBtn key={link.path} link={link} isActive={isActive} onClick={() => goTo(link.path)} compact />;
                    })}
                    {dropdownControls}
                  </nav>
                  <div className="flex items-center gap-1 ml-auto shrink-0">
                    <motion.button onClick={() => setSearchOpen(v => !v)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-foreground/60 hover:bg-muted/70 transition-all" aria-label="Szukaj">
                      <Search className="h-4 w-4" />
                    </motion.button>
                    <motion.button onClick={toggleTheme} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-foreground/60 hover:bg-muted/70 transition-all">
                      {isNightMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    </motion.button>
                    <motion.button
                      onClick={() => goTo("/rolka")}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 px-2.5 py-1.5 text-[11px] font-bold text-white shadow-sm"
                    >
                      <PlaySquare className="h-3.5 w-3.5" />
                      <span className="hidden xl:inline">Rolki</span>
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Desktop search overlay */}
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
                        aria-label="Zamknij wyszukiwarkę"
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
          </div>
        )}

        {/* ── MOBILE ──────────────────────────────────────────────────── */}
        {isMobile && (
          <div className={`px-3 pt-2 pb-2 transition-all duration-300 ${scrolled ? "bg-background/96 border-b border-border/40 shadow-sm" : ""}`}>
            <div className="flex items-center justify-between">
              <button onClick={() => goTo("/")} className="flex items-center group" aria-label="Love Bydgoszcz">
                <img src="/logo-love-bydgoszcz.png" alt="Love Bydgoszcz" className="h-7 w-auto object-contain" />
              </button>
              <div className="flex items-center gap-1">
                <motion.button onClick={() => setSearchOpen(v => !v)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-foreground/60 hover:bg-muted/70 transition-all" aria-label="Szukaj">
                  <Search className="h-4 w-4" />
                </motion.button>
                <motion.button onClick={toggleTheme} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-foreground/60 hover:bg-muted/70 transition-all">
                  {isNightMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </motion.button>
                <motion.button onClick={() => setMobileOpen(v => !v)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-foreground/60 hover:bg-muted/70 transition-all" aria-label="Menu">
                  {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </motion.button>
              </div>
            </div>

            <AnimatePresence>
              {searchOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="overflow-hidden">
                  <div className="relative mt-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <input autoFocus type="text" placeholder="Szukaj..." value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={handleSearch}
                      className="h-9 w-full rounded-xl border border-border bg-background pl-9 pr-4 text-sm text-foreground outline-none focus:border-primary" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {mobileOpen && (
                <motion.div initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="mx-auto max-w-md mt-2 rounded-2xl border border-border/60 bg-card/98 p-2 shadow-xl backdrop-blur-xl">
                  <div className="space-y-0.5">
                    {allLinks.map((link) => {
                      const Icon = link.icon;
                      const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                      const cfg = getActiveCfg(link.path);
                      return (
                        <button key={link.path} onClick={() => goTo(link.path)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-150 ${isActive ? cfg.active : "text-foreground hover:bg-muted/60"}`}>
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="flex-1 text-left">{link.name}</span>
                          {isActive && <div className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />}
                        </button>
                      );
                    })}
                    <div className="pt-1 border-t border-border/40 mt-1">
                      <button onClick={() => { navigate("/rolka"); setMobileOpen(false); }}
                        className="flex w-full items-center gap-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 px-3.5 py-2.5 text-sm font-bold text-white">
                        <PlaySquare className="w-4 h-4" />
                        Rolki
                      </button>
                    </div>
                    <div className="pt-1 border-t border-border/40 mt-1">
                      <button onClick={toggleTheme}
                        className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted/60 transition-colors">
                        {isNightMode ? <Sun className="h-4 w-4 text-primary" /> : <Moon className="h-4 w-4 text-primary" />}
                        {isNightMode ? "Tryb dzienny" : "Tryb nocny"}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </motion.header>
    </>
  );
}