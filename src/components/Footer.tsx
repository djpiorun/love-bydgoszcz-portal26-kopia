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
    <footer className="mt-0 overflow-hidden border-t border-white/40 bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(248,250,252,0.98))] dark:border-white/8 dark:bg-[linear-gradient(180deg,rgba(6,10,24,0.96),rgba(2,6,23,1))]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-white/60 bg-[linear-gradient(135deg,rgba(255,255,255,0.94),rgba(255,247,237,0.9)_34%,rgba(239,246,255,0.92)_100%)] p-6 shadow-[0_30px_80px_-50px_rgba(15,23,42,0.35)] backdrop-blur-xl dark:border-white/8 dark:bg-[linear-gradient(135deg,rgba(18,24,42,0.96),rgba(34,16,40,0.9)_34%,rgba(8,28,42,0.94)_100%)] dark:shadow-[0_35px_90px_-50px_rgba(34,211,238,0.18)] sm:p-8">
          <div className="pointer-events-none absolute left-0 top-0 h-36 w-36 -translate-x-1/4 -translate-y-1/4 rounded-full bg-rose-200/40 blur-3xl dark:bg-fuchsia-500/12" />
          <div className="pointer-events-none absolute right-0 bottom-0 h-40 w-40 translate-x-1/4 translate-y-1/4 rounded-full bg-sky-200/40 blur-3xl dark:bg-cyan-400/12" />

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr_1fr]">
            <div className="space-y-5">
              <Link to="/" className="inline-flex items-center">
                <img src="/logo-love-bydgoszcz.png" alt={portalName} className="h-16 w-auto object-contain sm:h-20" />
              </Link>
              <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">{footerDescription}</p>
              <div className="flex flex-wrap items-center gap-3">
                <a href={facebookUrl} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/80 text-slate-500 transition-all hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white dark:border-white/10 dark:bg-white/6 dark:text-slate-300"><Facebook className="h-4 w-4" /></a>
                <a href={instagramUrl} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/80 text-slate-500 transition-all hover:border-primary hover:bg-primary hover:text-white dark:border-white/10 dark:bg-white/6 dark:text-slate-300"><Instagram className="h-4 w-4" /></a>
                <a href={youtubeUrl} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/80 text-slate-500 transition-all hover:border-primary hover:bg-primary hover:text-white dark:border-white/10 dark:bg-white/6 dark:text-slate-300"><Youtube className="h-4 w-4" /></a>
                <a href={twitterUrl} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/80 text-slate-500 transition-all hover:border-foreground hover:bg-foreground hover:text-white dark:border-white/10 dark:bg-white/6 dark:text-slate-300 dark:hover:border-primary dark:hover:bg-primary"><Twitter className="h-4 w-4" /></a>
              </div>
            </div>

            <div>
              <h4 className="mb-4 text-sm font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Sekcje</h4>
              <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
                <li><Link to="/miasto" className="flex items-center gap-2 hover:text-primary"><Newspaper className="h-4 w-4" /> Miasto</Link></li>
                <li><Link to="/bydgoszczanie" className="flex items-center gap-2 hover:text-primary"><Users className="h-4 w-4" /> Bydgoszczanie</Link></li>
                <li><Link to="/nekrolog" className="flex items-center gap-2 hover:text-primary"><Heart className="h-4 w-4" /> Strefa Pamięci</Link></li>
              </ul>
            </div>

            <div className="rounded-3xl border border-white/70 bg-white/74 p-5 backdrop-blur-sm dark:border-white/10 dark:bg-white/6">
              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">Kontakt</p>
              <ul className="mt-3 space-y-3 text-sm text-slate-700 dark:text-slate-200">
                <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-primary" /><span>{footerLocationLine1}<br />{footerLocationLine2}</span></li>
                <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /><a href={`mailto:${contactEmail}`} className="hover:text-primary">{contactEmail}</a></li>
                <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /><a href={`tel:${contactPhone.replace(/\s+/g, "")}`} className="hover:text-primary">{contactPhone}</a></li>
              </ul>
              {isAuthenticated ? (
                <Link
                  to="/profil"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-bold text-background transition-colors hover:opacity-90"
                >
                  <Users className="h-4 w-4" />
                  Profil
                </Link>
              ) : null}
            </div>
          </div>

          <div className="relative z-10 mt-8 flex flex-col gap-2 border-t border-white/60 pt-6 text-xs text-slate-500 md:flex-row md:items-center md:justify-between dark:border-white/10 dark:text-slate-400">
            <p>2013 - {new Date().getFullYear()} Redakcja Love Bydgoszcz</p>
            <p className="inline-flex items-center gap-1.5">Stworzone z <Heart className="h-3.5 w-3.5 fill-primary text-primary" /> dla Bydgoszczy</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
