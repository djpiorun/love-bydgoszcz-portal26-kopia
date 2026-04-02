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

// ── Category colors ───────────────────────────────────────────────────────────
const CATEGORY_COLORS: Record<string, {
  active: string; dot: string; hoverBg: string; hoverText: string; hoverIcon: string;
}> = {
  "/sport":           { active: "bg-blue-600 text-white",    dot: "bg-blue-500",    hoverBg: "hover:bg-blue-600 hover:text-white",    hoverText: "group-hover:text-blue-600 dark:group-hover:text-blue-400",    hoverIcon: "group-hover:text-blue-600 dark:group-hover:text-blue-400" },
  "/polityka":        { active: "bg-slate-700 text-white",   dot: "bg-slate-500",   hoverBg: "hover:bg-slate-700 hover:text-white",   hoverText: "group-hover:text-slate-700 dark:group-hover:text-slate-300",  hoverIcon: "group-hover:text-slate-700 dark:group-hover:text-slate-300" },
  "/inwestycje":      { active: "bg-orange-600 text-white",  dot: "bg-orange-500",  hoverBg: "hover:bg-orange-600 hover:text-white",  hoverText: "group-hover:text-orange-600 dark:group-hover:text-orange-400", hoverIcon: "group-hover:text-orange-600 dark:group-hover:text-orange-400" },
  "/nasze-dzialania": { active: "bg-emerald-600 text-white", dot: "bg-emerald-500", hoverBg: "hover:bg-emerald-600 hover:text-white", hoverText: "group-hover:text-emerald-600 dark:group-hover:text-emerald-400", hoverIcon: "group-hover:text-emerald-600 dark:group-hover:text-emerald-400" },
  "/nasze_dzialania": { active: "bg-emerald-600 text-white", dot: "bg-emerald-500", hoverBg: "hover:bg-emerald-600 hover:text-white", hoverText: "group-hover:text-emerald-600 dark:group-hover:text-emerald-400", hoverIcon: "group-hover:text-emerald-600 dark:group-hover:text-emerald-400" },
  "/medyczna":        { active: "bg-teal-600 text-white",    dot: "bg-teal-500",    hoverBg: "hover:bg-teal-600 hover:text-white",    hoverText: "group-hover:text-teal-600 dark:group-hover:text-teal-400",    hoverIcon: "group-hover:text-teal-600 dark:group-hover:text-teal-400" },
  "/kontakt":         { active: "bg-rose-600 text-white",    dot: "bg-rose-500",    hoverBg: "hover:bg-rose-600 hover:text-white",    hoverText: "group-hover:text-rose-600 dark:group-hover:text-rose-400",    hoverIcon: "group-hover:text-rose-600 dark:group-hover:text-rose-400" },
  "/kultura":         { active: "bg-violet-600 text-white",  dot: "bg-violet-500",  hoverBg: "hover:bg-violet-600 hover:text-white",  hoverText: "group-hover:text-violet-600 dark:group-hover:text-violet-400", hoverIcon: "group-hover:text-violet-600 dark:group-hover:text-violet-400" },
  "/gastronomia":     { active: "bg-amber-600 text-white",   dot: "bg-amber-500",   hoverBg: "hover:bg-amber-600 hover:text-white",   hoverText: "group-hover:text-amber-600 dark:group-hover:text-amber-400",  hoverIcon: "group-hover:text-amber-600 dark:group-hover:text-amber-400" },
  "/rozrywka":        { active: "bg-pink-600 text-white",    dot: "bg-pink-500",    hoverBg: "hover:bg-pink-600 hover:text-white",    hoverText: "group-hover:text-pink-600 dark:group-hover:text-pink-400",    hoverIcon: "group-hover:text-pink-600 dark:group-hover:text-pink-400" },
  "/biznes":          { active: "bg-cyan-700 text-white",    dot: "bg-cyan-600",    hoverBg: "hover:bg-cyan-700 hover:text-white",    hoverText: "group-hover:text-cyan-700 dark:group-hover:text-cyan-400",    hoverIcon: "group-hover:text-cyan-700 dark:group-hover:text-cyan-400" },
  "/aktualizacje":    { active: "bg-indigo-600 text-white",  dot: "bg-indigo-500",  hoverBg: "hover:bg-indigo-600 hover:text-white",  hoverText: "group-hover:text-indigo-600 dark:group-hover:text-indigo-400", hoverIcon: "group-hover:text-indigo-600 dark:group-hover:text-indigo-400" },
  "/miasto":          { active: "bg-primary text-primary-foreground", dot: "bg-primary", hoverBg: "hover:bg-primary hover:text-primary-foreground", hoverText: "group-hover:text-primary", hoverIcon: "group-hover:text-primary" },
};
const DEFAULT_CFG = { active: "bg-primary text-primary-foreground", dot: "bg-primary", hoverBg: "hover:bg-primary hover:text-primary-foreground", hoverText: "group-hover:text-primary", hoverIcon: "group-hover:text-primary" };

function getCfg(pathname: string) {
  const match = Object.keys(CATEGORY_COLORS).find(k => pathname === k || pathname.startsWith(k + "/"));
  return match ? CATEGORY_COLORS[match] : DEFAULT_CFG;
}

// ── Static nav data ───────────────────────────────────────────────────────────
type NavItem = { name: string; path: string; icon: LucideIcon; tooltip?: string; desc?: string };

const ROW1_ITEMS: NavItem[] = [
  { name: "Wiadomości",  path: "/miasto",      icon: Newspaper,  tooltip: "Najnowsze miejskie informacje" },
  { name: "Aktualizacje",path: "/aktualizacje",icon: Bell,       tooltip: "Bieżące aktualizacje portalu" },
  { name: "Rozrywka",    path: "/rozrywka",    icon: Laugh,      tooltip: "Czas wolny i atrakcje" },
  { name: "Kultura",     path: "/kultura",     icon: Music,      tooltip: "Wydarzenia, sztuka i lokalne życie" },
  { name: "Gastronomia", path: "/gastronomia", icon: Utensils,   tooltip: "Kuchnia bydgoska w jednym miejscu" },
  { name: "Medycyna",    path: "/medyczna",    icon: HeartPulse, tooltip: "Zdrowie i medycyna w mieście" },
];

const ROW2_ITEMS: NavItem[] = [
  { name: "Biznes",    path: "/biznes",    icon: Briefcase, tooltip: "Lokalna gospodarka i przedsiębiorczość" },
  { name: "Sport",     path: "/sport",     icon: Trophy,    tooltip: "Miejska kultura sportu i wyniki" },
  { name: "Inwestycje",path: "/inwestycje",icon: HardHat,   tooltip: "Rozwój miasta i najważniejsze zmiany" },
  { name: "Polityka",  path: "/polityka",  icon: Building2, tooltip: "Sprawy miasta, decyzje i ludzie" },
];

const MORE_ITEMS: NavItem[] = [
  { name: "Nasze Działania", path: "/nasze-dzialania", icon: Target,    desc: "To, co robimy lokalnie" },
  { name: "Bydgoszczanie",   path: "/bydgoszczanie",   icon: Users,     desc: "Ludzie i społeczność" },
  { name: "Nekrologi",       path: "/nekrolog",        icon: Heart,     desc: "Strefa Pamięci" },
  { name: "Transport",       path: "/rozklad-jazdy",   icon: TramFront, desc: "Rozkład jazdy MZK" },
  { name: "Pogoda",          path: "/pogoda",          icon: CloudSun,  desc: "Aktualna pogoda" },
];

const KONTAKT_ITEMS: NavItem[] = [
  { name: "Napisz do nas", path: "/kontakt", icon: Mail, desc: "Formularz kontaktowy" },
];

// ── Tooltip — z-index 300 so it appears above Row 2 ──────────────────────────
function NavTooltip({ text }: { text: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.92 }}
      transition={{ duration: 0.12, ease: "easeOut" }}
      className="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-[300] pointer-events-none"
    >
      <div className="relative whitespace-nowrap rounded-lg border border-border/70 bg-card/98 px-2.5 py-1 text-[10.5px] font-semibold text-foreground shadow-xl backdrop-blur-md">
        {text}
        <div
          className="absolute -top-[4px] left-1/2 -translate-x-1/2 h-2 w-2 rotate-45 bg-card border-l border-t border-border/70"
          style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }}
        />
      </div>
    </motion.div>
  );
}

// ── Row 1 NavBtn — fills with category color on hover ────────────────────────
function Row1Btn({ link, isActive, onClick, index, darkHero = false }: {
  link: NavItem; isActive: boolean; onClick: () => void; index: number; darkHero?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const cfg = getCfg(link.path);
  const Icon = link.icon;

  return (
    <motion.div
      className="relative shrink-0"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.button
        onClick={onClick}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.95 }}
        className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-bold transition-all duration-200 ${
          isActive
            ? `${cfg.active} shadow-sm`
            : darkHero
              ? `text-white/90 ${cfg.hoverBg}`
              : `text-foreground/80 dark:text-white/80 ${cfg.hoverBg}`
        }`}
      >
        <Icon className="h-3.5 w-3.5 shrink-0" />
        <span className="whitespace-nowrap">{link.name}</span>
      </motion.button>
      <AnimatePresence>
        {hovered && link.tooltip && !isActive && (
          <NavTooltip text={link.tooltip} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Row 2 NavBtn — text + icon turn category color on hover ──────────────────
function Row2Btn({ link, isActive, onClick, index, darkHero = false }: {
  link: NavItem; isActive: boolean; onClick: () => void; index: number; darkHero?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const cfg = getCfg(link.path);
  const Icon = link.icon;

  return (
    <motion.div
      className="relative shrink-0 group"
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 + index * 0.04, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <motion.button
        onClick={onClick}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[12px] font-bold transition-all duration-200 ${
          isActive
            ? `${cfg.active} shadow-sm`
            : darkHero
              ? "text-white/75 hover:bg-white/15 hover:text-white"
              : "text-foreground/65 dark:text-white/60 hover:bg-muted/60 dark:hover:bg-white/8"
        }`}
      >
        <Icon className={`h-3.5 w-3.5 shrink-0 transition-colors duration-200 ${!isActive && !darkHero ? cfg.hoverIcon : ""}`} />
        <span className={`whitespace-nowrap transition-colors duration-200 ${!isActive && !darkHero ? cfg.hoverText : ""}`}>{link.name}</span>
      </motion.button>
      <AnimatePresence>
        {hovered && link.tooltip && !isActive && (
          <NavTooltip text={link.tooltip} />
        )}
      </AnimatePresence>
    </motion.div>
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
      className={`absolute top-full mt-2 rounded-2xl border border-border/60 bg-card/98 p-2 shadow-2xl backdrop-blur-xl z-[160] ${
        align === "right" ? "right-0" : "left-0"
      }`}
    >
      {children}
    </motion.div>
  );
}

// ── DropdownItem — styled button with icon, name, desc ───────────────────────
function DropdownItem({ icon: Icon, name, desc, isActive, activeClass, onClick, color }: {
  icon: LucideIcon; name: string; desc?: string; isActive: boolean; activeClass?: string; onClick: () => void; color?: string;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.02, x: 2 }}
      whileTap={{ scale: 0.98 }}
      className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all duration-150 ${
        isActive ? `${activeClass ?? "bg-primary text-primary-foreground"}` : "text-foreground hover:bg-muted/80"
      }`}
    >
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all duration-150 ${
        isActive ? "bg-white/20" : `bg-muted group-hover:bg-background ${color ? `group-hover:${color}` : ""}`
      }`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="text-left flex-1 min-w-0">
        <div className="font-semibold leading-tight text-[13px]">{name}</div>
        {desc && <div className={`text-[11px] mt-0.5 leading-tight ${isActive ? "opacity-70" : "text-muted-foreground"}`}>{desc}</div>}
      </div>
    </motion.button>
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

  const menuData = useQuery(api.menuItems.list);
  const hasConvexData = menuData !== undefined && menuData.length > 0;

  const moreLinks: NavItem[] = hasConvexData
    ? menuData.filter(i => i.placement === "more" && i.isActive).sort((a, b) => a.order - b.order)
        .map(i => ({ name: i.label, path: i.path, icon: resolveIcon(i.icon), tooltip: i.tooltip, desc: i.tooltip }))
    : MORE_ITEMS;

  const kontaktLinks: NavItem[] = hasConvexData
    ? menuData.filter(i => i.placement === "kontakt" && i.isActive).sort((a, b) => a.order - b.order)
        .map(i => ({ name: i.label, path: i.path, icon: resolveIcon(i.icon), tooltip: i.tooltip, desc: i.tooltip }))
    : KONTAKT_ITEMS;

  const allLinks: NavItem[] = [...ROW1_ITEMS, ...ROW2_ITEMS, ...moreLinks, { name: "Kontakt", path: "/kontakt", icon: Mail }];

  useEffect(() => {
    const saved = window.localStorage.getItem("lovebydgoszcz-theme");
    const dark = saved === "night";
    document.documentElement.classList.toggle("dark", dark);
    setIsNightMode(dark);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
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
    setMobileOpen(false); setMoreOpen(false); setKontaktOpen(false);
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

  // Detect dark hero pages (category pages with dark backgrounds)
  const DARK_HERO_PATHS = ["/sport", "/polityka", "/inwestycje", "/nasze-dzialania", "/nasze_dzialania", "/rozrywka", "/kultura", "/gastronomia", "/medyczna", "/biznes", "/aktualizacje"];
  const isDarkHeroPage = !scrolled && DARK_HERO_PATHS.some(p => location.pathname === p || location.pathname.startsWith(p + "/"));

  // ── Dropdown controls ─────────────────────────────────────────────────────
  const renderDropdowns = (darkHero = false) => {
    // Text color for Więcej/Kontakt buttons — same as nav items
    const btnBase = darkHero
      ? "text-white/90"
      : "text-foreground/80 dark:text-white/80";
    const btnHover = "hover:bg-muted/80 dark:hover:bg-white/10 hover:text-foreground dark:hover:text-white";

    return (
      <>
        {/* Więcej */}
        <div ref={moreRef} className="relative shrink-0"
          onMouseEnter={() => setMoreOpen(true)} onMouseLeave={() => setMoreOpen(false)}
        >
          <motion.button
            onClick={() => setMoreOpen(v => !v)}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-1 rounded-xl px-2.5 py-2 text-[13px] font-bold transition-all duration-200 ${
              isMoreActive || moreOpen
                ? "bg-muted text-foreground"
                : `${btnBase} ${btnHover}`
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
                <div className="w-64 space-y-0.5">
                  {moreLinks.map((link, i) => (
                    <motion.div
                      key={link.path}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.15, delay: i * 0.04 }}
                    >
                      <DropdownItem
                        icon={link.icon}
                        name={link.name}
                        desc={link.desc}
                        isActive={location.pathname === link.path || location.pathname.startsWith(link.path + "/")}
                        onClick={() => goTo(link.path)}
                      />
                    </motion.div>
                  ))}
                </div>
              </DropdownPanel>
            )}
          </AnimatePresence>
        </div>

        {/* Kontakt */}
        <div ref={kontaktRef} className="relative shrink-0"
          onMouseEnter={() => setKontaktOpen(true)} onMouseLeave={() => setKontaktOpen(false)}
        >
          <motion.button
            onClick={() => goTo("/kontakt")}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-1 rounded-xl px-2.5 py-2 text-[13px] font-bold transition-all duration-200 ${
              isKontaktActive || kontaktOpen
                ? "bg-rose-600 text-white shadow-sm"
                : `${btnBase} hover:bg-rose-600 hover:text-white`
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
                <div className="w-60 space-y-0.5">
                  {kontaktLinks.map((link, i) => (
                    <motion.div
                      key={link.path}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.15, delay: i * 0.04 }}
                    >
                      <DropdownItem
                        icon={link.icon}
                        name={link.name}
                        desc={link.desc}
                        isActive={location.pathname === link.path || location.pathname.startsWith(link.path + "/")}
                        activeClass="bg-rose-600 text-white"
                        onClick={() => goTo(link.path)}
                      />
                    </motion.div>
                  ))}
                  <div className="mx-2 my-1.5 border-t border-border/40" />
                  <div className="px-2 py-1.5 space-y-2">
                    <a href="mailto:redakcja@lovebydgoszcz.pl" className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all group">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted group-hover:bg-background transition-colors">
                        <Mail className="h-3.5 w-3.5 text-rose-500" />
                      </div>
                      <span className="font-medium">redakcja@lovebydgoszcz.pl</span>
                    </a>
                    <a href="tel:+48523353000" className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-all group">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted group-hover:bg-background transition-colors">
                        <Phone className="h-3.5 w-3.5 text-rose-500" />
                      </div>
                      <span className="font-medium">52 335 30 00</span>
                    </a>
                    <div className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] text-muted-foreground">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted">
                        <MapPin className="h-3.5 w-3.5 text-rose-500" />
                      </div>
                      <span className="font-medium">Bydgoszcz, Polska</span>
                    </div>
                  </div>
                </div>
              </DropdownPanel>
            )}
          </AnimatePresence>
        </div>
      </>
    );
  };

  // ── Logo ──────────────────────────────────────────────────────────────────
  const LogoBtn = ({ h = "h-8" }: { h?: string }) => (
    <motion.button
      onClick={() => goTo("/")}
      whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
      className="flex shrink-0 items-center"
      aria-label="Love Bydgoszcz — strona główna"
    >
      <img
        src="https://harmless-tapir-303.convex.cloud/api/storage/b89b7542-a258-4f4a-92c2-9dbddb5d5619"
        alt="Love Bydgoszcz"
        className={`${h} w-auto object-contain`}
        onError={(e) => { (e.target as HTMLImageElement).src = "/assets/logo-lovebydgoszcz.png"; }}
      />
    </motion.button>
  );

  // ── Right controls ────────────────────────────────────────────────────────
  const RightControls = ({ darkHero = false }: { darkHero?: boolean }) => (
    <div className="flex items-center gap-1 ml-1 shrink-0">
      <motion.button
        onClick={() => setSearchOpen(v => !v)}
        whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.93 }}
        className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-200 ${
          darkHero
            ? "text-white/80 hover:bg-white/20 hover:text-white"
            : "text-foreground/60 hover:bg-muted/80 hover:text-foreground"
        }`}
        aria-label="Szukaj"
      >
        <Search className="h-4 w-4" />
      </motion.button>

      <motion.button
        onClick={() => navigate("/rolka")}
        whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
        className="flex h-8 items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 px-2.5 text-[11px] font-bold text-white shadow-sm hover:shadow-md hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
      >
        <PlaySquare className="h-3.5 w-3.5" />
        <span className="hidden xl:inline">Rolki</span>
      </motion.button>

      <motion.button
        onClick={toggleTheme}
        whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.93 }}
        className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-200 ${
          darkHero
            ? "text-white/80 hover:bg-white/20 hover:text-white"
            : "text-foreground/60 hover:bg-muted/80 hover:text-foreground"
        }`}
        aria-label={isNightMode ? "Tryb dzienny" : "Tryb nocny"}
      >
        <AnimatePresence mode="wait">
          {isNightMode ? (
            <motion.span key="sun" initial={{ rotate: -90, opacity: 0, scale: 0.7 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 90, opacity: 0, scale: 0.7 }} transition={{ duration: 0.2 }}>
              <Sun className="h-4 w-4 text-amber-400" />
            </motion.span>
          ) : (
            <motion.span key="moon" initial={{ rotate: 90, opacity: 0, scale: 0.7 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: -90, opacity: 0, scale: 0.7 }} transition={{ duration: 0.2 }}>
              <Moon className="h-4 w-4" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );

  return (
    <>
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 right-0 z-[140]"
      >
        {/* ── DESKTOP ─────────────────────────────────────────────────── */}
        {!isMobile && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-2">
            <AnimatePresence mode="wait">
              {!scrolled ? (
                /* ── EXPANDED (top of page) — transparent or dark-hero glass, two rows ── */
                <motion.div
                  key="expanded"
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col gap-0.5 py-1.5"
                >
                  {/* ── Row 1 ── */}
                  <div className={`flex items-center gap-0 px-2 py-1 rounded-2xl transition-all duration-300 ${
                    isDarkHeroPage
                      ? "bg-black/35 backdrop-blur-md border border-white/12"
                      : ""
                  }`}>
                    <LogoBtn h="h-8" />
                    <div className={`h-5 w-px shrink-0 mx-2 ${isDarkHeroPage ? "bg-white/25" : "bg-foreground/20 dark:bg-white/20"}`} />
                    <div className="flex items-center gap-0">
                      {ROW1_ITEMS.map((link, i) => {
                        const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                        return <Row1Btn key={link.path} link={link} isActive={isActive} onClick={() => goTo(link.path)} index={i} darkHero={isDarkHeroPage} />;
                      })}
                      <div className="flex items-center gap-0 ml-1">
                        {renderDropdowns(isDarkHeroPage)}
                      </div>
                    </div>
                    <div className="flex-1" />
                    <RightControls darkHero={isDarkHeroPage} />
                  </div>

                  {/* ── Row 2: centered secondary items ── */}
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-center justify-center"
                  >
                    <div className={`flex items-center gap-0 rounded-2xl px-1.5 py-0.5 backdrop-blur-sm border transition-all duration-300 ${
                      isDarkHeroPage
                        ? "bg-black/25 border-white/10"
                        : "bg-foreground/4 dark:bg-white/5 border-foreground/8 dark:border-white/8"
                    }`}>
                      {ROW2_ITEMS.map((link, i) => {
                        const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                        return (
                          <div key={link.path} className="flex items-center">
                            {i > 0 && <div className={`h-3 w-px mx-0.5 ${isDarkHeroPage ? "bg-white/15" : "bg-foreground/12 dark:bg-white/12"}`} />}
                            <Row2Btn link={link} isActive={isActive} onClick={() => goTo(link.path)} index={i} darkHero={isDarkHeroPage} />
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                </motion.div>
              ) : (
                /* ── COMPACT (scrolled) — frosted glass, single row ── */
                <motion.div
                  key="compact"
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center gap-0.5 rounded-2xl border border-border/50 bg-background/92 px-3 py-1.5 shadow-[0_4px_32px_-4px_rgba(0,0,0,0.12)] backdrop-blur-xl mt-1"
                >
                  <LogoBtn h="h-7" />
                  <div className="h-5 w-px bg-border/50 shrink-0 mx-2" />
                  <nav className="flex items-center gap-0 flex-1 min-w-0">
                    {ROW1_ITEMS.map((link, i) => {
                      const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                      return <Row1Btn key={link.path} link={link} isActive={isActive} onClick={() => goTo(link.path)} index={i} />;
                    })}
                    <div className="flex items-center gap-0 ml-1">
                      {renderDropdowns(false)}
                    </div>
                  </nav>
                  <RightControls />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* ── MOBILE ──────────────────────────────────────────────────── */}
        {isMobile && (
          <div className="px-3 pt-2 pb-1">
            <div className={`flex items-center gap-2 rounded-2xl border px-3 py-2 backdrop-blur-xl transition-all duration-300 ${
              scrolled
                ? "bg-background/94 border-border/50 shadow-[0_4px_28px_-4px_rgba(0,0,0,0.12)]"
                : isDarkHeroPage
                  ? "bg-black/35 border-white/12"
                  : "bg-background/70 border-white/20 dark:border-white/10 dark:bg-background/60"
            }`}>
              <LogoBtn h="h-7" />
              <div className="flex-1" />
              <motion.button onClick={() => setSearchOpen(v => !v)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${isDarkHeroPage && !scrolled ? "text-white/80 hover:bg-white/20" : "text-foreground/60 hover:bg-muted/70"}`} aria-label="Szukaj">
                <Search className="h-4 w-4" />
              </motion.button>
              <motion.button onClick={toggleTheme} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${isDarkHeroPage && !scrolled ? "text-white/80 hover:bg-white/20" : "text-foreground/60 hover:bg-muted/70"}`}>
                <AnimatePresence mode="wait">
                  {isNightMode ? (
                    <motion.span key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                      <Sun className="h-4 w-4 text-amber-400" />
                    </motion.span>
                  ) : (
                    <motion.span key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                      <Moon className="h-4 w-4" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
              <motion.button onClick={() => setMobileOpen(v => !v)} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${isDarkHeroPage && !scrolled ? "text-white/80 hover:bg-white/20" : "text-foreground/60 hover:bg-muted/70"}`} aria-label="Menu">
                <AnimatePresence mode="wait">
                  {mobileOpen ? (
                    <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                      <X className="h-4 w-4" />
                    </motion.span>
                  ) : (
                    <motion.span key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                      <Menu className="h-4 w-4" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>

            {/* Mobile search */}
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

            {/* Mobile menu drawer */}
            <AnimatePresence>
              {mobileOpen && (
                <motion.div initial={{ opacity: 0, y: -8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }} transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="mx-auto max-w-md mt-2 rounded-2xl border border-border/60 bg-card/98 p-2 shadow-xl backdrop-blur-xl">
                  <div className="space-y-0.5">
                    {allLinks.map((link) => {
                      const Icon = link.icon;
                      const isActive = location.pathname === link.path || location.pathname.startsWith(link.path + "/");
                      const cfg = getCfg(link.path);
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
                        {isNightMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-primary" />}
                        {isNightMode ? "Tryb dzienny" : "Tryb nocny"}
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
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[150] flex items-center justify-center bg-black/55 backdrop-blur-md"
                onClick={() => setSearchOpen(false)}>
                <motion.div initial={{ scale: 0.93, opacity: 0, y: 12 }} animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.93, opacity: 0, y: 12 }} transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="relative w-full max-w-xl px-4" onClick={(e) => e.stopPropagation()}>
                  <div className="relative">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input autoFocus type="text" placeholder="Szukaj artykułów, wydarzeń, miejsc... (Enter)"
                      value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={handleSearch}
                      className="w-full pl-14 pr-5 py-4 bg-card rounded-2xl text-base border-2 border-border focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all shadow-2xl" />
                    <button onClick={() => setSearchOpen(false)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center w-8 h-8 rounded-xl hover:bg-muted transition-colors" aria-label="Zamknij wyszukiwarkę">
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