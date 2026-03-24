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
    <footer className="mt-0 border-t-0 bg-transparent">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="portal-panel relative overflow-hidden rounded-[2.25rem] p-6 backdrop-blur-xl sm:p-8 dark:border-[color:var(--border-soft)] dark:bg-[image:none] dark:bg-[color:var(--bg-section)]">
          <div className="pointer-events-none absolute left-0 top-0 h-32 w-32 -translate-x-1/4 -translate-y-1/4 rounded-full bg-sky-200/35 blur-3xl dark:bg-primary/10" />
          <div className="pointer-events-none absolute right-0 bottom-0 h-36 w-36 translate-x-1/4 translate-y-1/4 rounded-full bg-amber-200/35 blur-3xl dark:bg-primary/8" />
          <div className="pointer-events-none absolute inset-y-0 right-6 hidden items-center opacity-[0.06] lg:flex">
            <img src="/logo-love-bydgoszcz.png" alt="" className="h-52 w-auto object-contain" />
          </div>
          <div className="pointer-events-none absolute inset-0 opacity-[0.16]" style={{ backgroundImage: "linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px)", backgroundSize: "30px 30px" }} />

          <div className="relative z-10 mb-6 flex items-center gap-3">
            <div className="rounded-full border border-primary/20 bg-background/80 px-3 py-1 text-[11px] font-black uppercase tracking-[0.24em] text-primary shadow-sm dark:bg-[color:var(--bg-surface)] dark:border-[color:var(--border-soft)]">
              Portal miejski
            </div>
            <div className="h-px flex-1 bg-gradient-to-r from-primary/25 via-border to-transparent" />
          </div>

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr_1fr]">
          <div className="space-y-5">
            <Link to="/" className="inline-flex items-center">
              <img src="/logo-love-bydgoszcz.png" alt={portalName} className="h-16 w-auto object-contain sm:h-20" />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground dark:text-[color:var(--text-secondary)]">{footerDescription}</p>
            <div className="flex flex-wrap items-center gap-3">
              <a href={facebookUrl} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/60 text-muted-foreground transition-all hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-surface)] dark:text-[color:var(--text-secondary)]"><Facebook className="h-4 w-4" /></a>
              <a href={instagramUrl} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/60 text-muted-foreground transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-surface)] dark:text-[color:var(--text-secondary)]"><Instagram className="h-4 w-4" /></a>
              <a href={youtubeUrl} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/60 text-muted-foreground transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-surface)] dark:text-[color:var(--text-secondary)]"><Youtube className="h-4 w-4" /></a>
              <a href={twitterUrl} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/60 text-muted-foreground transition-all hover:border-foreground hover:bg-foreground hover:text-background dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-surface)] dark:text-[color:var(--text-secondary)] dark:hover:border-primary dark:hover:bg-primary dark:hover:text-primary-foreground"><Twitter className="h-4 w-4" /></a>
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-black uppercase tracking-[0.2em] text-muted-foreground dark:text-[color:var(--text-muted)]">Sekcje</h4>
            <ul className="space-y-3 text-sm text-foreground/85 dark:text-[color:var(--text-secondary)]">
              <li><Link to="/miasto" className="flex items-center gap-2 hover:text-primary"><Newspaper className="h-4 w-4" /> Miasto</Link></li>
              <li><Link to="/bydgoszczanie" className="flex items-center gap-2 hover:text-primary"><Users className="h-4 w-4" /> Bydgoszczanie</Link></li>
              <li><Link to="/nekrolog" className="flex items-center gap-2 hover:text-primary"><Heart className="h-4 w-4" /> Strefa Pamięci</Link></li>
            </ul>
          </div>

          <div className="rounded-3xl border border-border/80 bg-background/70 p-5 backdrop-blur-sm dark:border-[color:var(--border-soft)] dark:bg-[color:var(--bg-surface)]">
            <p className="text-[11px] font-black uppercase tracking-[0.22em] text-muted-foreground dark:text-[color:var(--text-muted)]">Kontakt</p>
            <ul className="mt-3 space-y-3 text-sm text-foreground/85 dark:text-[color:var(--text-secondary)]">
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

        <div className="relative z-10 mt-8 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between dark:border-[color:var(--border-soft)] dark:text-[color:var(--text-muted)]">
          <p>2013 - {new Date().getFullYear()} Redakcja Love Bydgoszcz</p>
          <p className="inline-flex items-center gap-1.5">Stworzone z <Heart className="h-3.5 w-3.5 fill-primary text-primary" /> dla Bydgoszczy</p>
        </div>
        </div>
      </div>
    </footer>
  );
}