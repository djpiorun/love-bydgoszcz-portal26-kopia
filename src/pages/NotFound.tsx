import { motion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Compass, Home, MapPin, Newspaper, Search, Sparkles, CalendarDays } from "lucide-react";

const quickLinks = [
  {
    label: "Aktualności",
    href: "/aktualizacje",
    icon: Newspaper,
    eyebrow: "Na teraz",
    description: "Wróć do bieżących wiadomości i tematów miasta.",
    tone: "from-amber-50 to-white border-amber-100",
    accent: "text-amber-600",
  },
  {
    label: "Wydarzenia",
    href: "/wydarzenia",
    icon: CalendarDays,
    eyebrow: "Kalendarz",
    description: "Sprawdź, co dzieje się dziś, w weekend i w najbliższych dniach.",
    tone: "from-rose-50 to-white border-rose-100",
    accent: "text-rose-600",
  },
  {
    label: "Miasto",
    href: "/miasto",
    icon: MapPin,
    eyebrow: "Przewodnik",
    description: "Znajdź historie, miejsca i ludzi, którzy tworzą rytm Bydgoszczy.",
    tone: "from-sky-50 to-white border-sky-100",
    accent: "text-sky-600",
  },
];

export default function NotFound() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/szukaj?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#fffaf6_0%,#ffffff_38%,#f7fbff_100%)] text-slate-900">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[6%] top-16 h-44 w-44 rounded-full bg-amber-200/40 blur-3xl" />
        <div className="absolute right-[9%] top-20 h-52 w-52 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="absolute left-[28%] bottom-16 h-40 w-40 rounded-full bg-rose-100/60 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:32px_32px] opacity-40" />
      </div>

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 rounded-[2rem] border border-white/80 bg-white/72 px-5 py-4 shadow-[0_18px_50px_rgba(15,23,42,0.06)] backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <img src="/logo-love-bydgoszcz.png" alt="Love Bydgoszcz" className="h-12 w-auto object-contain" />
            <div>
              <div className="text-[11px] font-black uppercase tracking-[0.26em] text-slate-400">Love Bydgoszcz</div>
              <div className="text-sm font-semibold text-slate-600">Wydanie specjalne: zagubiona strona</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.22em] text-amber-700">
              <Sparkles className="h-3.5 w-3.5" />
              Portal lifestyle
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.22em] text-white">
              404
            </div>
          </div>
        </div>

        <div className="grid flex-1 gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="relative"
          >
            <div className="absolute -left-4 top-4 text-[7rem] font-black leading-none tracking-[-0.1em] text-slate-200/80 sm:text-[9rem] lg:text-[11rem]">
              404
            </div>

            <div className="relative rounded-[2.6rem] border border-white/80 bg-white/80 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur sm:p-8">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-rose-100 bg-rose-50 px-4 py-2 text-[11px] font-black uppercase tracking-[0.24em] text-rose-600">
                <Compass className="h-3.5 w-3.5" />
                Nowa wersja 404
              </div>

              <h1 className="max-w-2xl text-4xl font-black leading-[0.98] tracking-tight text-slate-900 sm:text-5xl lg:text-[4.25rem]">
                Ten adres nie trafił do finalnego wydania.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Zamiast klasycznego komunikatu błędu masz tu bardziej redakcyjny ekran powrotu: jasno, lekko,
                z czytelnym układem i szybką drogą do treści portalu.
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[1.8rem] bg-[linear-gradient(135deg,#fff3e8,#ffffff)] p-5">
                  <div className="text-[11px] font-black uppercase tracking-[0.24em] text-amber-600">Kierunek</div>
                  <div className="mt-2 text-xl font-black text-slate-900">Wróć do miasta</div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    Aktualności, wydarzenia i lokalne historie są zaledwie jedno kliknięcie dalej.
                  </p>
                </div>
                <div className="rounded-[1.8rem] bg-[linear-gradient(135deg,#eef7ff,#ffffff)] p-5">
                  <div className="text-[11px] font-black uppercase tracking-[0.24em] text-sky-600">Układ</div>
                  <div className="mt-2 text-xl font-black text-slate-900">Mobilny i czysty</div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">
                    Nowa kompozycja nie rozjeżdża się na telefonie i nie wygląda jak obcy ekran systemowy.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSearch} className="mt-7">
                <div className="flex flex-col gap-3 rounded-[2rem] border border-slate-200 bg-slate-50/90 p-3 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Szukaj artykułów, działów, miejsc..."
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-rose-300 focus:ring-4 focus:ring-rose-100"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 text-sm font-bold text-white transition-colors hover:bg-slate-800"
                  >
                    <Search className="h-4 w-4" />
                    Szukaj
                  </button>
                </div>
              </form>

              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  onClick={() => navigate(-1)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Wróć
                </button>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-orange-400 to-amber-400 px-5 py-3 text-sm font-bold text-white shadow-[0_18px_40px_rgba(244,114,182,0.24)] transition-all hover:-translate-y-0.5"
                >
                  <Home className="h-4 w-4" />
                  Strona główna
                </Link>
              </div>
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: "easeOut" }}
            className="grid gap-4"
          >
            <div className="rounded-[2.4rem] border border-white/80 bg-white/84 p-5 shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-black uppercase tracking-[0.24em] text-slate-400">Redakcyjny plan awaryjny</div>
                  <div className="mt-1 text-2xl font-black text-slate-900">Co możesz zrobić teraz?</div>
                </div>
                <div className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-black uppercase tracking-[0.22em] text-white">Plan B</div>
              </div>

              <div className="grid gap-3">
                <div className="rounded-[1.6rem] border border-slate-100 bg-[linear-gradient(135deg,#fff8ef,#ffffff)] p-4">
                  <div className="text-[11px] font-black uppercase tracking-[0.22em] text-amber-600">01</div>
                  <div className="mt-1 text-lg font-black text-slate-900">Przejdź do aktualności</div>
                  <div className="mt-1 text-sm leading-relaxed text-slate-500">
                    To najszybszy sposób, by wrócić do tego, co dzieje się teraz w mieście.
                  </div>
                </div>
                <div className="rounded-[1.6rem] border border-slate-100 bg-[linear-gradient(135deg,#fff1f2,#ffffff)] p-4">
                  <div className="text-[11px] font-black uppercase tracking-[0.22em] text-rose-600">02</div>
                  <div className="mt-1 text-lg font-black text-slate-900">Sprawdź wydarzenia</div>
                  <div className="mt-1 text-sm leading-relaxed text-slate-500">
                    Jeśli szukałeś konkretnego miejsca lub daty, sekcja wydarzeń będzie najbliżej celu.
                  </div>
                </div>
                <div className="rounded-[1.6rem] border border-slate-100 bg-[linear-gradient(135deg,#eef7ff,#ffffff)] p-4">
                  <div className="text-[11px] font-black uppercase tracking-[0.22em] text-sky-600">03</div>
                  <div className="mt-1 text-lg font-black text-slate-900">Skorzystaj z wyszukiwarki</div>
                  <div className="mt-1 text-sm leading-relaxed text-slate-500">
                    Wpisz temat, nazwę miejsca, osobę albo dział portalu i skróć drogę do treści.
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
              {quickLinks.map((link, index) => {
                const Icon = link.icon;
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 + index * 0.05 }}
                  >
                    <Link
                      to={link.href}
                      className={`group flex h-full items-start gap-4 rounded-[2rem] border bg-gradient-to-br p-4 shadow-[0_14px_36px_rgba(15,23,42,0.05)] transition-all hover:-translate-y-1 ${link.tone}`}
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm">
                        <Icon className={`h-5 w-5 ${link.accent}`} />
                      </div>
                      <div className="min-w-0">
                        <div className={`text-[11px] font-black uppercase tracking-[0.22em] ${link.accent}`}>{link.eyebrow}</div>
                        <div className="mt-1 text-lg font-black text-slate-900">{link.label}</div>
                        <div className="mt-1 text-sm leading-relaxed text-slate-500">{link.description}</div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>
        </div>
      </main>

      <div className="relative z-10 border-t border-white/70 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 text-center sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img src="/logo-love-bydgoszcz.png" alt="Love Bydgoszcz" className="h-10 w-auto object-contain" />
            <div className="text-left">
              <div className="text-sm font-black text-slate-900">Love Bydgoszcz</div>
              <div className="text-xs text-slate-500">Portal lifestyle o mieście, kulturze i ludziach.</div>
            </div>
          </div>
          <Link to="/" className="text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900">
            Wróć na stronę główną
          </Link>
        </div>
      </div>
    </div>
  );
}
