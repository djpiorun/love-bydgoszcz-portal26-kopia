import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Facebook, Instagram, Youtube, Twitter, Mail, MapPin, Phone, Newspaper, CalendarDays, Users, Heart } from "lucide-react";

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
    <footer className="mt-16 border-t border-slate-200/80 bg-transparent">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.9fr]">
          <div className="space-y-5">
            <Link to="/" className="flex items-center gap-3">
              <img src="/logo-love-bydgoszcz.png" alt={portalName} className="h-12 w-auto object-contain" />
              <div>
                <p className="text-xl font-black tracking-tight text-slate-900">{portalName}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Portal lifestyle</p>
              </div>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-slate-600">{footerDescription}</p>
            <div className="flex flex-wrap items-center gap-3">
              <a href={facebookUrl} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50"><Facebook className="h-4 w-4" /></a>
              <a href={instagramUrl} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50"><Instagram className="h-4 w-4" /></a>
              <a href={youtubeUrl} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50"><Youtube className="h-4 w-4" /></a>
              <a href={twitterUrl} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50"><Twitter className="h-4 w-4" /></a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-black uppercase tracking-[0.2em] text-slate-500">Sekcje</h4>
            <ul className="space-y-3 text-sm text-slate-700">
              <li><Link to="/miasto" className="flex items-center gap-2 hover:text-primary"><Newspaper className="h-4 w-4" /> Miasto</Link></li>
              <li><Link to="/wydarzenia" className="flex items-center gap-2 hover:text-primary"><CalendarDays className="h-4 w-4" /> Wydarzenia</Link></li>
              <li><Link to="/bydgoszczanie" className="flex items-center gap-2 hover:text-primary"><Users className="h-4 w-4" /> Bydgoszczanie</Link></li>
              <li><Link to="/nekrolog" className="flex items-center gap-2 hover:text-primary"><Heart className="h-4 w-4" /> Strefa Pamięci</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-black uppercase tracking-[0.2em] text-slate-500">Kontakt</h4>
            <ul className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-primary" /><span>{footerLocationLine1}<br />{footerLocationLine2}</span></li>
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /><a href={`mailto:${contactEmail}`} className="hover:text-primary">{contactEmail}</a></li>
              <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /><a href={`tel:${contactPhone.replace(/\s+/g, "")}`} className="hover:text-primary">{contactPhone}</a></li>
            </ul>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white/75 p-5 backdrop-blur-sm">
            <p className="text-[11px] font-black uppercase tracking-[0.22em] text-slate-500">Love Bydgoszcz</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Miejski portal o wydarzeniach, stylu życia, kulturze i ludziach, którzy tworzą rytm Bydgoszczy.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {portalName}. Wszelkie prawa zastrzeżone.</p>
          <p>{footerBottomNote}</p>
        </div>
      </div>
    </footer>
  );
}
