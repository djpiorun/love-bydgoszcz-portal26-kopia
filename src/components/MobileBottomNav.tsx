import { motion } from "framer-motion";
import {
  Bell,
  CloudSun,
  Heart,
  Home,
  Search,
  TramFront,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";

const mobileNavItems = [
  { label: "Start", path: "/", icon: Home, match: (pathname: string) => pathname === "/" },
  { label: "Szukaj", path: "/szukaj", icon: Search, match: (pathname: string) => pathname.startsWith("/szukaj") },
  { label: "Aktualne", path: "/aktualizacje", icon: Bell, match: (pathname: string) => pathname.startsWith("/aktualizacje") },
  { label: "Pogoda", path: "/pogoda", icon: CloudSun, match: (pathname: string) => pathname.startsWith("/pogoda") },
  { label: "Więcej", path: "/profil", icon: Heart, match: (pathname: string) => pathname.startsWith("/profil") },
] as const;

export default function MobileBottomNav() {
  const isMobile = useIsMobile();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  if (!isMobile) return null;
  if (
    location.pathname.startsWith("/panel") ||
    location.pathname.startsWith("/auth") ||
    location.pathname.startsWith("/logowanie")
  ) {
    return null;
  }

  const items = mobileNavItems.map((item) =>
    item.label === "Więcej"
      ? {
          ...item,
          path: isAuthenticated ? "/profil" : "/nekrolog",
          icon: isAuthenticated ? Heart : TramFront,
          label: isAuthenticated ? "Profil" : "Transport",
          match: isAuthenticated
            ? (pathname: string) => pathname.startsWith("/profil")
            : (pathname: string) =>
                pathname.startsWith("/rozklad-jazdy") || pathname.startsWith("/nekrolog"),
        }
      : item,
  );

  return (
    <motion.nav
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="mobile-bottom-nav safe-bottom-padding fixed inset-x-0 bottom-0 z-[160] md:hidden"
      aria-label="Dolna nawigacja"
    >
      <div className="mx-auto max-w-md px-3 pb-3">
        <div className="grid grid-cols-5 gap-1 rounded-[1.75rem] border border-border/60 bg-card/96 p-2 shadow-xl backdrop-blur-xl">
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.match(location.pathname);

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  navigate(item.path);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] font-semibold transition-all duration-200 ${
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
}
