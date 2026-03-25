import { motion } from "framer-motion";
import { Bell, Grid3X3, Home, Search, User } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";

const NAV_ITEMS = [
  {
    label: "Główna",
    path: "/",
    icon: Home,
    match: (p: string) => p === "/",
  },
  {
    label: "Kategorie",
    path: "/miasto",
    icon: Grid3X3,
    match: (p: string) =>
      ["/miasto", "/rozrywka", "/kultura", "/biznes", "/gastronomia", "/medyczna", "/bydgoszczanie"].includes(p),
  },
  {
    label: "Szukaj",
    path: "/szukaj",
    icon: Search,
    match: (p: string) => p.startsWith("/szukaj"),
  },
  {
    label: "Aktualności",
    path: "/aktualizacje",
    icon: Bell,
    match: (p: string) => p.startsWith("/aktualizacje"),
  },
  {
    label: "Profil",
    path: "/profil",
    icon: User,
    match: (p: string) =>
      p.startsWith("/profil") || p.startsWith("/autor") || p.startsWith("/auth") || p.startsWith("/logowanie"),
  },
] as const;

export default function MobileBottomNav() {
  const isMobile = useIsMobile();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  if (!isMobile) return null;
  if (location.pathname.startsWith("/panel")) return null;

  return (
    <motion.nav
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 bottom-0 z-[160] md:hidden"
      aria-label="Dolna nawigacja"
    >
      {/* frosted glass bar */}
      <div
        className="border-t border-border/25"
        style={{
          background: "hsl(var(--background) / 0.94)",
          backdropFilter: "blur(24px) saturate(1.6)",
          WebkitBackdropFilter: "blur(24px) saturate(1.6)",
          boxShadow: "0 -1px 0 hsl(var(--border) / 0.2), 0 -16px 48px rgba(0,0,0,0.08)",
        }}
      >
        <div className="flex items-stretch px-2">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isProfile = item.label === "Profil";
            const targetPath = isProfile ? (isAuthenticated ? "/profil" : "/auth") : item.path;
            const active = isProfile
              ? location.pathname.startsWith("/profil") || location.pathname.startsWith("/auth") || location.pathname.startsWith("/logowanie")
              : item.match(location.pathname);

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  navigate(targetPath);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="relative flex flex-1 flex-col items-center justify-center gap-1 py-2.5 pb-4 transition-all duration-200 active:scale-[0.88]"
                aria-current={active ? "page" : undefined}
              >
                {/* active background */}
                {active && (
                  <motion.span
                    layoutId="nav-active-bg"
                    className="absolute inset-x-1.5 inset-y-1 rounded-2xl"
                    style={{ background: "hsl(var(--primary) / 0.10)" }}
                    transition={{ type: "spring", stiffness: 480, damping: 36 }}
                  />
                )}
                <div className="relative flex flex-col items-center gap-[3px]">
                  <Icon
                    className={`h-[1.2rem] w-[1.2rem] transition-all duration-200 ${
                      active ? "text-primary" : "text-muted-foreground"
                    }`}
                    strokeWidth={active ? 2.5 : 1.8}
                  />
                  <span
                    className={`text-[9.5px] font-bold leading-none transition-colors duration-200 ${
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
        {/* iOS safe area spacer */}
        <div style={{ height: "env(safe-area-inset-bottom, 0px)" }} />
      </div>
    </motion.nav>
  );
}