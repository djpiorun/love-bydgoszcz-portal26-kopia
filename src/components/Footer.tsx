import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Heart, Instagram, Facebook, Youtube, Twitter, Mail, MapPin, Phone } from "lucide-react";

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
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-8 border-t border-slate-800 mt-20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 text-white">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Heart className="w-6 h-6 text-white fill-white" />
              </div>
              <span className="text-2xl font-black tracking-tight">{portalName}</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              {footerDescription}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href={facebookUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href={instagramUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href={youtubeUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors">
                <Youtube className="w-4 h-4" />
              </a>
              <a href={twitterUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-sky-500 hover:text-white transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-sm">Odkrywaj</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/miasto" className="hover:text-blue-400 transition-colors">Miasto</Link></li>
              <li><Link to="/rozrywka" className="hover:text-purple-400 transition-colors">Rozrywka i Kultura</Link></li>
              <li><Link to="/gastronomia" className="hover:text-orange-400 transition-colors">Gdzie zjeść?</Link></li>
              <li><Link to="/biznes" className="hover:text-emerald-400 transition-colors">Biznes</Link></li>
              <li><Link to="/wydarzenia" className="hover:text-rose-400 transition-colors">Kalendarz wydarzeń</Link></li>
            </ul>
          </div>

          {/* About Us */}
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-sm">O nas</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/o-nas" className="hover:text-amber-400 transition-colors">Redakcja</Link></li>
              <li><Link to="/wspolpraca" className="hover:text-teal-400 transition-colors">Współpraca i Reklama</Link></li>
              <li><Link to="/patronaty" className="hover:text-indigo-400 transition-colors">Patronaty Medialne</Link></li>
              <li><Link to="/polityka-prywatnosci" className="hover:text-slate-300 transition-colors">Polityka Prywatności</Link></li>
              <li><Link to="/kontakt" className="hover:text-primary transition-colors">Kontakt</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-sm">Kontakt</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <span>{footerLocationLine1}<br/>{footerLocationLine2}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-primary shrink-0" />
                <a href={`mailto:${contactEmail}`} className="hover:text-primary transition-colors">{contactEmail}</a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <a href={`tel:${contactPhone.replace(/\s+/g, "")}`} className="hover:text-primary transition-colors">{contactPhone}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {portalName}. Wszelkie prawa zastrzeżone.</p>
          <p className="flex items-center gap-1.5">
            <Heart className="w-3 h-3 text-primary fill-primary" />
            {footerBottomNote}
          </p>
        </div>
      </div>
    </footer>
  );
}
