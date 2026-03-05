import { Link } from "react-router";
import { Heart, Instagram, Facebook, Youtube, Twitter, Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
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
              <span className="text-2xl font-black tracking-tight">Love Bydgoszcz</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Twój codzienny przewodnik po Bydgoszczy. Odkrywaj z nami najlepsze miejsca, wydarzenia i historie z życia miasta.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a href="#" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary hover:text-white transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary hover:text-white transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary hover:text-white transition-colors">
                <Youtube className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary hover:text-white transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-sm">Odkrywaj</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/kategoria/miasto" className="hover:text-primary transition-colors">Miasto</Link></li>
              <li><Link to="/kategoria/rozrywka" className="hover:text-primary transition-colors">Rozrywka i Kultura</Link></li>
              <li><Link to="/kategoria/gastronomia" className="hover:text-primary transition-colors">Gdzie zjeść?</Link></li>
              <li><Link to="/kategoria/biznes" className="hover:text-primary transition-colors">Biznes</Link></li>
              <li><Link to="/wydarzenia" className="hover:text-primary transition-colors">Kalendarz wydarzeń</Link></li>
            </ul>
          </div>

          {/* About Us */}
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-sm">O nas</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/o-nas" className="hover:text-primary transition-colors">Redakcja</Link></li>
              <li><Link to="/wspolpraca" className="hover:text-primary transition-colors">Współpraca i Reklama</Link></li>
              <li><Link to="/patronaty" className="hover:text-primary transition-colors">Patronaty Medialne</Link></li>
              <li><Link to="/polityka-prywatnosci" className="hover:text-primary transition-colors">Polityka Prywatności</Link></li>
              <li><Link to="/kontakt" className="hover:text-primary transition-colors">Kontakt</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold mb-4 uppercase tracking-wider text-sm">Kontakt</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <span>ul. Długa 12<br/>85-034 Bydgoszcz</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-primary shrink-0" />
                <a href="mailto:redakcja@lovebydgoszcz.pl" className="hover:text-primary transition-colors">redakcja@lovebydgoszcz.pl</a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <a href="tel:+48123456789" className="hover:text-primary transition-colors">+48 123 456 789</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Love Bydgoszcz. Wszelkie prawa zastrzeżone.</p>
          <p className="flex items-center gap-1">
            Stworzone z <Heart className="w-3 h-3 text-primary fill-primary" /> w Bydgoszczy
          </p>
        </div>
      </div>
    </footer>
  );
}