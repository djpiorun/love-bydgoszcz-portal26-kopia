import { motion, AnimatePresence } from "framer-motion";
import { Bell, Grid3X3, Home, Search, User, X, Building2, Flame, HeartPulse, Heart, Music, Palette, TramFront, Users, TrendingUp, Zap, CloudSun, CalendarDays, MapPin, Briefcase } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";
import { useState } from "react";

// ─── Category Overlay ─────────────────────────────────────────────────────────

const MAIN_CATEGORIES = [
  { href: "/miasto",        label: "Miasto",        color: "bg-blue-500",    from: "#2563eb", to: "#0891b2",  icon: Building2 },
  { href: "/rozrywka",      label: "Rozrywka",      color: "bg-rose-500",    from: "#e11d48", to: "#db2777",  icon: Music },
  { href: "/kultura",       label: "Kultura",       color: "bg-amber-500",   from: "#d97706", to: "#ea580c",  icon: Palette },
  { href: "/biznes",        label: "Biznes",        color: "bg-emerald-500", from: "#059669", to: "#0d9488",  icon: TrendingUp },
  { href: "/gastronomia",   label: "Gastronomia",   color: "bg-orange-500",  from: "#ea580c", to: "#dc2626",  icon: Flame },
  { href: "/bydgoszczanie", label: "Bydgoszczanie", color: "bg-violet-500",  from: "#7c3aed", to: "#9333ea",  icon: Users },
  { href: "/medyczna",      label: "Medycyna",      color: "bg-teal-500",    from: "#0d9488", to: "#0891b2",  icon: HeartPulse },
];

const SERVICE_ITEMS = [
  { href: "/pogoda",    label: "Pogoda",        sublabel: "Bydgoszcz",  color: "bg-sky-500",    from: "#0ea5e9", to: "#0891b2",  icon: CloudSun },
  { href: "/rozklad",   label: "Rozkład Jazdy", sublabel: "MZK",        color: "bg-blue-600",   from: "#3b82f6", to: "#2563eb",  icon: TramFront },
  { href: "/nekrolog",  label: "Pamięć",        sublabel: "Nekrologi",  color: "bg-slate-500",  from: "#64748b", to: "#475569",  icon: Heart },
  { href: "/wydarzenia",label: "Wydarzenia",    sublabel: "Bydgoszcz",  color: "bg-indigo-500", from: "#6366f1", to: "#8b5cf6",  icon: CalendarDays },
  { href: "/miejsca",   label: "Miejsca",       sublabel: "Katalog",    color: "bg-pink-500",   from: "#ec4899", to: "#db2777",  icon: MapPin },
  { href: "/firmy",     label: "Baza Firm",     sublabel: "Katalog",    color: "bg-emerald-600",from: "#059669", to: "#047857",  icon: Briefcase },
];

function CategoryOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate();

  const go = (href: string) => {
    nav(href);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 z-[150] bg-background/80 backdrop-blur-xl"
          />

          {/* Sheet sliding up from bottom */}
          <motion.div
            initial={{ y: "100%", opacity: 0.6 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.6 }}
            transition={{ type: "spring", damping: 32, stiffness: 340 }}
            className="fixed inset-x-0 bottom-0 z-[155] flex flex-col"
            style={{
              maxHeight: "88vh",
              borderRadius: "2rem 2rem 0 0",
              background: "hsl(var(--background))",
              boxShadow: "0 -24px 60px -20px rgba(0,0,0,0.22), 0 -1px 0 0 hsl(var(--border)/0.3)",
              paddingBottom: "calc(5.5rem + env(safe-area-inset-bottom, 0px))",
            }}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1 shrink-0">
              <div className="h-1 w-10 rounded-full bg-border/60" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 pb-3 pt-1 shrink-0">
              <div>
                <h2 className="text-[18px] font-black tracking-[-0.03em] text-foreground">Kategorie</h2>
                <p className="text-[11px] font-medium text-muted-foreground mt-0.5">Wybierz temat który Cię interesuje</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground active:scale-90 transition-transform duration-150"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto px-4 pb-2">
              {/* Main categories */}
              <div className="grid grid-cols-2 gap-2.5 mb-4">
                {MAIN_CATEGORIES.map((cat, i) => {
                  const Icon = cat.icon;
                  return (
                    <motion.button
                      key={cat.href}
                      type="button"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => go(cat.href)}
                      className="relative flex items-center gap-3 overflow-hidden rounded-[1.25rem] p-3.5 text-left active:scale-[0.97] transition-transform duration-150"
                      style={{
                        background: `linear-gradient(135deg, ${cat.from}18, ${cat.to}10)`,
                        border: `1px solid ${cat.from}28`,
                      }}
                    >
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.75rem] shadow-sm"
                        style={{ background: `linear-gradient(135deg, ${cat.from}, ${cat.to})` }}
                      >
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                      <span className="text-[13px] font-black text-foreground leading-tight">{cat.label}</span>
                      {/* Subtle glow */}
                      <div
                        className="absolute right-0 top-0 h-full w-12 opacity-[0.07] pointer-events-none"
                        style={{ background: `linear-gradient(270deg, ${cat.from}, transparent)` }}
                      />
                    </motion.button>
                  );
                })}
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3 mb-3">
                <div className="h-px flex-1 bg-border/40" />
                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground/60">Poznaj także</span>
                <div className="h-px flex-1 bg-border/40" />
              </div>

              {/* Services grid */}
              <div className="grid grid-cols-3 gap-2">
                {SERVICE_ITEMS.map((svc, i) => {
                  const Icon = svc.icon;
                  return (
                    <motion.button
                      key={svc.href}
                      type="button"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2, delay: 0.28 + i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                      onClick={() => go(svc.href)}
                      className="relative flex flex-col items-center gap-1.5 overflow-hidden rounded-[1.1rem] p-3 text-center active:scale-[0.96] transition-transform duration-150"
                      style={{
                        background: `linear-gradient(145deg, ${svc.from}, ${svc.to})`,
                      }}
                    >
                      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.14)_0%,transparent_55%)]" />
                      <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-[0.6rem] bg-white/20">
                        <Icon className="h-4 w-4 text-white" />
                      </div>
                      <div className="relative z-10">
                        <p className="text-[11px] font-black leading-tight text-white">{svc.label}</p>
                        <p className="mt-0.5 text-[8.5px] font-medium text-white/65">{svc.sublabel}</p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Bottom Nav ───────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  {
    label: "Główna",
    path: "/",
    icon: Home,
    match: (p: string) => p === "/",
    action: null as null | (() => void),
  },
  {
    label: "Kategorie",
    path: null as string | null,
    icon: Grid3X3,
    match: (p: string) =>
      ["/miasto", "/rozrywka", "/kultura", "/biznes", "/gastronomia", "/medyczna", "/bydgoszczanie"].includes(p),
    action: "categories" as null | string,
  },
  {
    label: "Szukaj",
    path: "/szukaj",
    icon: Search,
    match: (p: string) => p.startsWith("/szukaj"),
    action: null as null | string,
  },
  {
    label: "Aktualności",
    path: "/aktualizacje",
    icon: Bell,
    match: (p: string) => p.startsWith("/aktualizacje"),
    action: null as null | string,
  },
  {
    label: "Profil",
    path: "/profil",
    icon: User,
    match: (p: string) =>
      p.startsWith("/profil") || p.startsWith("/autor") || p.startsWith("/auth") || p.startsWith("/logowanie"),
    action: null as null | string,
  },
] as const;

export default function MobileBottomNav() {
  const isMobile = useIsMobile();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [catOpen, setCatOpen] = useState(false);

  if (!isMobile) return null;
  if (location.pathname.startsWith("/panel")) return null;
  if (location.pathname.startsWith("/rolka")) return null;

  return (
    <>
      <CategoryOverlay open={catOpen} onClose={() => setCatOpen(false)} />

      <motion.nav
        initial={{ y: 32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 bottom-0 z-[160] md:hidden"
        aria-label="Dolna nawigacja"
      >
        <div
          className="border-t border-border/40 bg-background/95 shadow-[0_-1px_0_0_hsl(var(--border)/0.3),0_-8px_24px_-4px_rgba(0,0,0,0.08)]"
          style={{ backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)" }}
        >
          <div className="flex items-stretch px-1">
            {NAV_ITEMS.map(item => {
              const Icon = item.icon;
              const isProfile = item.label === "Profil";
              const isCategories = item.label === "Kategorie";
              const targetPath = isProfile ? (isAuthenticated ? "/profil" : "/auth") : (item.path ?? "/");
              const active = isCategories
                ? catOpen || item.match(location.pathname)
                : isProfile
                ? location.pathname.startsWith("/profil") || location.pathname.startsWith("/auth") || location.pathname.startsWith("/logowanie")
                : item.match(location.pathname);

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    if (isCategories) {
                      setCatOpen(v => !v);
                      return;
                    }
                    navigate(targetPath);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="relative flex flex-1 flex-col items-center justify-center gap-1 py-2.5 transition-all duration-200 active:scale-90"
                  style={{ paddingBottom: "calc(0.625rem + env(safe-area-inset-bottom, 0px))" }}
                  aria-current={active ? "page" : undefined}
                >
                  {/* active background pill */}
                  {active && (
                    <motion.span
                      layoutId="nav-active-bg"
                      className="absolute inset-x-1.5 top-1 bottom-1 rounded-2xl bg-primary/10"
                      transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                  <div className="relative flex flex-col items-center gap-1">
                    <Icon
                      className={`h-[1.25rem] w-[1.25rem] transition-colors duration-200 ${
                        active ? "text-primary" : "text-muted-foreground"
                      }`}
                      strokeWidth={active ? 2.5 : 1.8}
                    />
                    <span
                      className={`text-[10px] font-bold leading-none transition-colors duration-200 ${
                        active ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </motion.nav>
    </>
  );
}