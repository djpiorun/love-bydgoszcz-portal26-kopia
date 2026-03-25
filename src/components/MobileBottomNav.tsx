import { motion } from "framer-motion";
import {
  Bell,
  CloudSun,
  Heart,
  Home,
  Search,
  TramFront,
  Newspaper,
  User,
  Grid3X3,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { useIsMobile } from "@/hooks/use-mobile";

const mobileNavItems = [
  { label: "Start", path: "/", icon: Home, match: (pathname: string) => pathname === "/" },
  { label: "Wiadomości", path: "/miasto", icon: Newspaper, match: (pathname: string) => pathname === "/miasto" || pathname === "/rozrywka" || pathname === "/kultura" || pathname === "/biznes" || pathname === "/gastronomia" },
  { label: "Szukaj", path: "/szukaj", icon: Search, match: (pathname: string) => pathname.startsWith("/szukaj") },
  { label: "Aktualne", path: "/aktualizacje", icon: Bell, match: (pathname: string) => pathname.startsWith("/aktualizacje") },
  { label: "Więcej", path: "/profil", icon: User, match: (pathname: string) => pathname.startsWith("/profil") || pathname.startsWith("/autor") || pathname.startsWith("/nekrolog") || pathname.startsWith("/rozklad-jazdy") || pathname.startsWith("/pogoda") },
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

  return (
    <motion.nav
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="fixed inset-x-0 bottom-0 z-[160] md:hidden"
      aria-label="Dolna nawigacja"
    >
      <div className="px-3 pb-4 pt-1">
        <div className="grid grid-cols-5 gap-1 rounded-[1.75rem] border border-border/60 bg-card/96 p-1.5 shadow-2xl backdrop-blur-xl">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const active = item.match(location.pathname);

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  if (item.label === "Więcej") {
                    navigate(isAuthenticated ? "/profil" : "/autor");
                  } else {
                    navigate(item.path);
                  }
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`flex min-h-[3.5rem] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 text-[10px] font-bold transition-all duration-200 ${
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="h-[1.1rem] w-[1.1rem]" />
                <span className="leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
}