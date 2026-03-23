import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Heart, Instagram, Facebook, Youtube, Twitter, Mail, MapPin, Phone, ArrowUpRight, Newspaper, CalendarDays, Users, Shield } from "lucide-react";

export default function Footer() {
  const settings = useQuery(api.settings.get);
  const portalName = settings?.portalName || "Love Bydgoszcz";
  const footerDescription =
    settings?.footerDescription ||
    "Twój codzienny przewodnik po Bydgoszczy. Odkrywaj z nami najlepsze miejsca, wydarzenia i historie z życia miasta.";
  const footerLocationLine1 = settings?.footerLocationLine1 || "Bydgoszcz, Polska";
  const footerLocationLine2 = settings?.footerLocationLine2 || "Kujawsko-Pomorskie";
  const footerBottomNote = settings?.footerBottomNote || "Stworzone z sercem w Bydgoszczy";
  const contactEmail = settings?.contactEmail || "redakcja@lovebydgoszcz.pl";
  const contactPhone = settings?.contactPhone || "+48 123 456 789";
  const facebookUrl = settings?.facebookUrl || "#";
  const instagramUrl = settings?.instagramUrl || "#";
  const youtubeUrl = settings?.youtubeUrl || "#";
  const twitterUrl = settings?.twitterUrl || "#";

  return (
    <footer className="mt-20 border-t border-border bg-slate-950 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-10 grid gap-6 lg:grid-cols-[1.3fr_0.9fr_0.9fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-sm sm:p-8">
            <Link to="/" className="flex items-center gap-3 text-white">
              <img src="/logo_white.svg" alt={portalName} className="h-10 w-auto object-contain" />
              <div>
                <p className="text-xl font-black tracking-tight">{portalName}</p>
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Lifestyle portal miasta</p>
              </div>
            </Link>

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300/90">
              {footerDescription}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                <div className="mb-2 flex items-center gap-2 text-slate-400">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="text-xs font-black uppercase tracking-[0.18em]">Redakcja</span>
                </div>
                <p className="text-sm font-semibold text-white">{footerLocationLine1}</p>
                <p className="text-sm text-slate-400">{footerLocationLine2}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                <div className="mb-2 flex items-center gap-2 text-slate-400">
                  <Mail className="h-4 w-4 text-primary" />
                  <span className="text-xs font-black uppercase tracking-[0.18em]">Kontakt</span>
                </div>
                <a href={`mailto:${contactEmail}`} className="block text-sm font-semibold text-white transition-colors hover:text-primary">{contactEmail}</a>
                <a href={`tel:${contactPhone.replace(/\s+/g, "")}`} className="mt-1 block text-sm text-slate-400 transition-colors hover:text-white">{contactPhone}</a>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a href={facebookUrl} target="_blank" rel="noreferrer" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-colors hover:bg-white/10">
                <Facebook className="h-4 w-4" />
              </a>
              <a href={instagramUrl} target="_blank" rel="noreferrer" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-colors hover:bg-white/10">
                <Instagram className="h-4 w-4" />
              </a>
              <a href={youtubeUrl} target="_blank" rel="noreferrer" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-colors hover:bg-white/10">
                <Youtube className="h-4 w-4" />
              </a>
              <a href={twitterUrl} target="_blank" rel="noreferrer" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 transition-colors hover:bg-white/10">
                <Twitter className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 sm:p-8">
            <h4 className="mb-5 text-sm font-black uppercase tracking-[0.22em] text-slate-400">Na skróty</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/miasto" className="flex items-center gap-3 transition-colors hover:text-white"><Newspaper className="h-4 w-4 text-primary" /> Wiadomości miejskie</Link></li>
              <li><Link to="/wydarzenia" className="flex items-center gap-3 transition-colors hover:text-white"><CalendarDays className="h-4 w-4 text-primary" /> Wydarzenia i kultura</Link></li>
              <li><Link to="/bydgoszczanie" className="flex items-center gap-3 transition-colors hover:text-white"><Users className="h-4 w-4 text-primary" /> Bydgoszczanie</Link></li>
              <li><Link to="/nekrolog" className="flex items-center gap-3 transition-colors hover:text-white"><Heart className="h-4 w-4 text-primary" /> Strefa Pamięci</Link></li>
            </ul>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 sm:p-8">
            <h4 className="mb-5 text-sm font-black uppercase tracking-[0.22em] text-slate-400">Informacje</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/kontakt" className="flex items-center justify-between gap-3 transition-colors hover:text-white"><span>Kontakt</span><ArrowUpRight className="h-4 w-4 text-slate-500" /></Link></li>
              <li><Link to="/wspolpraca" className="flex items-center justify-between gap-3 transition-colors hover:text-white"><span>Współpraca i reklama</span><ArrowUpRight className="h-4 w-4 text-slate-500" /></Link></li>
              <li><Link to="/patronaty" className="flex items-center justify-between gap-3 transition-colors hover:text-white"><span>Patronaty medialne</span><ArrowUpRight className="h-4 w-4 text-slate-500" /></Link></li>
              <li><Link to="/polityka-prywatnosci" className="flex items-center justify-between gap-3 transition-colors hover:text-white"><span>Polityka prywatności</span><Shield className="h-4 w-4 text-slate-500" /></Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {portalName}. Wszelkie prawa zastrzeżone.</p>
          <p className="flex items-center gap-2">
            <Heart className="h-3.5 w-3.5 fill-primary text-primary" />
            {footerBottomNote}
          </p>
        </div>
      </div>
    </footer>
  );
}