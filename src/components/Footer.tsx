import { Heart, Mail, Phone, MapPin, Instagram, Facebook, Twitter, ArrowRight } from "lucide-react";

const footerLinks = {
  portal: [
    { label: "Miasto", href: "#miasto" },
    { label: "Rozrywka", href: "#rozrywka" },
    { label: "Kultura", href: "#kultura" },
    { label: "Biznes", href: "#biznes" },
    { label: "Gastronomia", href: "#gastronomia" },
  ],
  info: [
    { label: "O nas", href: "#" },
    { label: "Reklama", href: "#" },
    { label: "Kontakt", href: "#kontakt" },
    { label: "Polityka prywatności", href: "#" },
    { label: "Regulamin", href: "#" },
  ],
};

export default function Footer() {
  const scrollTo = (href: string) => {
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer id="kontakt" className="bg-foreground text-background">
      {/* Top CTA */}
      <div className="border-b border-background/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-black mb-1">
                Bądź na bieżąco z <span className="text-primary">Bydgoszczą</span>
              </h3>
              <p className="text-background/60 text-sm">Dołącz do tysięcy mieszkańców, którzy czytają Love Bydgoszcz</p>
            </div>
            <div className="flex gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-background/10 hover:bg-primary flex items-center justify-center transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-background/10 hover:bg-primary flex items-center justify-center transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-background/10 hover:bg-primary flex items-center justify-center transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Heart className="w-5 h-5 text-white fill-white" />
              </div>
              <span className="font-black text-2xl">
                <span className="text-primary">Love</span> Bydgoszcz
              </span>
            </div>
            <p className="text-sm text-background/60 leading-relaxed mb-5 max-w-sm">
              Twój nowoczesny portal miejski. Najnowsze wydarzenia, kultura, biznes i gastronomia — wszystko o Bydgoszczy w jednym miejscu.
            </p>
            <div className="space-y-2 text-sm text-background/60">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" />
                <span>redakcja@lovebydgoszcz.pl</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary" />
                <span>+48 52 123 45 67</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                <span>ul. Gdańska 1, 85-001 Bydgoszcz</span>
              </div>
            </div>
          </div>

          {/* Portal links */}
          <div>
            <h4 className="font-bold mb-4 text-background/90 text-sm uppercase tracking-wider">Portal</h4>
            <ul className="space-y-2.5">
              {footerLinks.portal.map((item) => (
                <li key={item.label}>
                  <button
                    onClick={() => scrollTo(item.href)}
                    className="text-sm text-background/60 hover:text-primary transition-colors flex items-center gap-1.5 group"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Info links */}
          <div>
            <h4 className="font-bold mb-4 text-background/90 text-sm uppercase tracking-wider">Informacje</h4>
            <ul className="space-y-2.5">
              {footerLinks.info.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="text-sm text-background/60 hover:text-primary transition-colors flex items-center gap-1.5 group"
                  >
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-background/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-background/40">
          <p>© 2024 Love Bydgoszcz. Wszelkie prawa zastrzeżone.</p>
          <p className="flex items-center gap-1">
            Zrobione z <Heart className="w-3 h-3 text-primary fill-primary" /> dla Bydgoszczy
          </p>
        </div>
      </div>
    </footer>
  );
}