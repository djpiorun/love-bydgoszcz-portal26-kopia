import { Heart, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer id="kontakt" className="bg-foreground text-background py-12 mt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <Heart className="w-4 h-4 text-white fill-white" />
              </div>
              <span className="font-bold text-xl">
                <span className="text-primary">Love</span> Bydgoszcz
              </span>
            </div>
            <p className="text-sm text-background/70 leading-relaxed">
              Twój przewodnik po Bydgoszczy. Najnowsze wydarzenia, kultura, biznes i gastronomia w jednym miejscu.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-semibold mb-3 text-background/90">Sekcje</h4>
            <ul className="space-y-2 text-sm text-background/70">
              {["Miasto", "Rozrywka", "Kultura", "Biznes", "Gastronomia"].map((item) => (
                <li key={item}>
                  <button
                    onClick={() => {
                      const el = document.querySelector(`#${item.toLowerCase()}`);
                      if (el) el.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="hover:text-primary transition-colors"
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-3 text-background/90">Kontakt</h4>
            <ul className="space-y-2 text-sm text-background/70">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" />
                <span>redakcja@lovebydgoszcz.pl</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                <span>+48 52 123 45 67</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                <span>ul. Gdańska 1, 85-001 Bydgoszcz</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-background/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-background/50">
          <p>© 2024 Love Bydgoszcz. Wszelkie prawa zastrzeżone.</p>
          <p className="flex items-center gap-1">
            Zrobione z <Heart className="w-3 h-3 text-primary fill-primary" /> dla Bydgoszczy
          </p>
        </div>
      </div>
    </footer>
  );
}
