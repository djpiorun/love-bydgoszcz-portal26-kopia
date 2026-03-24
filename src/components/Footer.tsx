import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Facebook, Instagram, Youtube, Twitter, Mail, MapPin, Phone, Newspaper, Users, Heart } from "lucide-react";

export default function Footer() {
  const settings = useQuery(api.settings.get);
  const { isAuthenticated } = useAuth();
  const portalName = settings?.portalName || "Love Bydgoszcz";
  const footerDescription =
    settings?.footerDescription ||
    "Twój codzienny przewodnik po Bydgoszczy. Odkrywaj z nami najlepsze miejsca, wydarzenia i historie z życia miasta.";
  const footerLocationLine1 = settings?.footerLocationLine1 || "Bydgoszcz, Polska";
  const footerLocationLine2 = settings?.footerLocationLine2 || "Kujawsko-Pomorskie";
  const contactEmail = settings?.contactEmail || "redakcja@lovebydgoszcz.pl";
  const contactPhone = settings?.contactPhone || "+48 52 335 30 00";
  const facebookUrl = "https://facebook.com/lovebydgoszcz";
  const instagramUrl = "https://instagram.com/lovebydgoszcz";
  const youtubeUrl = settings?.youtubeUrl || "#";
  const twitterUrl = settings?.twitterUrl || "#";

  return (
    <footer className="mt-0 overflow-hidden border-t border-slate-200 bg-white dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(6,10,24,0.96),rgba(2,6,23,1))]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 rounded-[1.75rem] border border-slate-200 bg-white px-5 py-5 shadow-[0_18px_40px_-30px_rgba(15,23,42,0.18)] dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.82),rgba(2,6,23,0.72))] sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <Link to="/" className="inline-flex items-center">
              <img src="/logo-love-bydgoszcz.png" alt={portalName} className="h-12 w-auto object-contain" />
            </Link>

            <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
              <Link to="/miasto" className="hover:text-primary">Miasto</Link>
              <Link to="/aktualizacje" className="hover:text-primary">Aktualności</Link>
              <Link to="/bydgoszczanie" className="hover:text-primary">Bydgoszczanie</Link>
              <Link to="/rozklad-jazdy" className="hover:text-primary">Transport</Link>
              <Link to="/nekrolog" className="hover:text-primary">Strefa Pamięci</Link>
            </nav>

            {isAuthenticated ? (
              <Link
                to="/profil"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-bold text-slate-700 transition-colors hover:border-primary hover:text-primary dark:border-white/10 dark:bg-white/6 dark:text-slate-200"
              >
                <Users className="h-4 w-4" />
                Profil
              </Link>
            ) : null}
          </div>

          <div className="flex flex-col gap-4 border-t border-slate-200 pt-4 text-sm text-slate-600 dark:border-white/10 dark:text-slate-300 lg:flex-row lg:items-center lg:justify-between">
            <p className="max-w-xl leading-relaxed">{footerDescription}</p>

            <div className="flex flex-wrap items-center gap-3">
              <a href={facebookUrl} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-all hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white dark:border-white/10 dark:bg-white/6 dark:text-slate-300"><Facebook className="h-4 w-4" /></a>
              <a href={instagramUrl} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-all hover:border-primary hover:bg-primary hover:text-white dark:border-white/10 dark:bg-white/6 dark:text-slate-300"><Instagram className="h-4 w-4" /></a>
              <a href={youtubeUrl} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-all hover:border-primary hover:bg-primary hover:text-white dark:border-white/10 dark:bg-white/6 dark:text-slate-300"><Youtube className="h-4 w-4" /></a>
              <a href={twitterUrl} target="_blank" rel="noreferrer" className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition-all hover:border-foreground hover:bg-foreground hover:text-white dark:border-white/10 dark:bg-white/6 dark:text-slate-300 dark:hover:border-primary dark:hover:bg-primary"><Twitter className="h-4 w-4" /></a>
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500 md:flex-row md:items-center md:justify-between dark:border-white/10 dark:text-slate-400">
            <p>2013 - {new Date().getFullYear()} Redakcja Love Bydgoszcz</p>
            <p className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              {footerLocationLine1}
            </p>
            <p className="inline-flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-primary" />
              <a href={`mailto:${contactEmail}`} className="hover:text-primary">{contactEmail}</a>
            </p>
            <p className="inline-flex items-center gap-1.5">Stworzone z <Heart className="h-3.5 w-3.5 fill-primary text-primary" /> dla Bydgoszczy</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
