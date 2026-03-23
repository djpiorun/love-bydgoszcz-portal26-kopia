import { motion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Compass, Heart, Home, MapPin, Newspaper, Search, Sparkles } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/szukaj?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const quickLinks = [
    { label: "Strona główna", href: "/", icon: Home, tone: "from-sky-50 to-white text-sky-700 border-sky-100" },
    { label: "Aktualności", href: "/aktualizacje", icon: Newspaper, tone: "from-amber-50 to-white text-amber-700 border-amber-100" },
    { label: "Miasto", href: "/miasto", icon: MapPin, tone: "from-rose-50 to-white text-rose-700 border-rose-100" },
    { label: "Kultura", href: "/kultura", icon: Heart, tone: "from-emerald-50 to-white text-emerald-700 border-emerald-100" },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#fffdf8_0%,#fff7f1_28%,#f8fbff_62%,#ffffff_100%)] text-slate-900">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(circle_at_top_left,rgba(251,191,36,0.18),transparent_30%),radial-gradient(circle_at_top_right,rgba(14,165,233,0.14),transparent_28%),radial-gradient(circle_at_50%_35%,rgba(244,114,182,0.10),transparent_24%)]" />
        <div className="absolute left-[8%] top-16 h-32 w-32 rounded-full bg-amber-200/35 blur-3xl" />
        <div className="absolute right-[10%] top-20 h-40 w-40 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="absolute left-[18%] bottom-24 h-36 w-36 rounded-full bg-rose-100/60 blur-3xl" />
        <div className="absolute right-[16%] bottom-14 h-40 w-40 rounded-full bg-cyan-100/60 blur-3xl" />
      </div>

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1.02fr_0.98fr]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <div className="mb-5 flex flex-wrap items-center gap-4">
              <img src="/logo-love-bydgoszcz.png" alt="Love Bydgoszcz" className="h-14 w-auto object-contain sm:h-16" />
              <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/80 px-4 py-2 text-[11px] font-black uppercase tracking-[0.24em] text-rose-600 shadow-[0_14px_40px_rgba(15,23,42,0.06)] backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                Portal lifestyle
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-100 bg-amber-50/90 px-4 py-2 text-[11px] font-black uppercase tracking-[0.24em] text-amber-700 shadow-sm">
                Numer specjalny
              </div>
            </div>

            <div className="mb-6">
              <div className="text-[5.5rem] font-black leading-none tracking-[-0.08em] text-slate-900 sm:text-[7rem] lg:text-[8.5rem]">
                404
              </div>
              <h1 className="mt-3 max-w-xl text-3xl font-black leading-[1.02] text-slate-900 sm:text-4xl lg:text-[3.4rem]">
                Ten adres wypadł z naszego miejskiego wydania.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Link mógł się zestarzeć, treść mogła zmienić adres albo po prostu skręciliśmy w złą ulicę.
                Zamiast martwego końca, wróć do aktualności, kultury i miejskich inspiracji.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <div className="rounded-2xl border border-white/80 bg-white/85 px-4 py-3 shadow-sm">
                  <div className="text-[11px] font-black uppercase tracking-[0.22em] text-rose-500">Ruch na skróty</div>
                  <div className="mt-1 text-sm font-semibold text-slate-800">Wróć do działów portalu</div>
                </div>
                <div className="rounded-2xl border border-white/80 bg-white/85 px-4 py-3 shadow-sm">
                  <div className="text-[11px] font-black uppercase tracking-[0.22em] text-sky-500">Na teraz</div>
                  <div className="mt-1 text-sm font-semibold text-slate-800">Skorzystaj z wyszukiwarki</div>
                </div>
              </div>
            </div>

            <form onSubmit={handleSearch} className="mb-6 max-w-xl">
              <div className="flex flex-col gap-3 rounded-[2rem] border border-slate-200/80 bg-white/90 p-3 shadow-[0_24px_60px_rgba(15,23,42,0.08)] backdrop-blur sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Szukaj artykułów, miejsc i tematów..."
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-rose-300 focus:bg-white focus:ring-4 focus:ring-rose-100"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 text-sm font-bold text-white transition-all hover:bg-slate-800"
                >
                  <Search className="h-4 w-4" />
                  Szukaj
                </button>
              </div>
            </form>

            <div className="mb-6 flex flex-wrap gap-3">
              <button
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/85 px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-white"
              >
                <ArrowLeft className="h-4 w-4" />
                Wróć
              </button>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-orange-400 to-amber-400 px-5 py-3 text-sm font-bold text-white shadow-[0_18px_40px_rgba(244,114,182,0.28)] transition-all hover:-translate-y-0.5"
              >
                <Home className="h-4 w-4" />
                Otwórz stronę główną
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {quickLinks.map((link, index) => {
                const Icon = link.icon;
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + index * 0.06 }}
                  >
                    <Link
                      to={link.href}
                      className={`group flex items-center gap-3 rounded-[1.75rem] border bg-gradient-to-br px-4 py-4 shadow-[0_16px_36px_rgba(15,23,42,0.05)] transition-all hover:-translate-y-1 ${link.tone}`}
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 shadow-sm">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-black text-slate-900">{link.label}</div>
                        <div className="text-xs font-medium text-slate-500">Przejdź do sekcji</div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="relative"
          >
            <div className="relative min-h-[34rem] overflow-hidden rounded-[2.8rem] border border-white/80 bg-white/88 p-5 shadow-[0_30px_80px_rgba(15,23,42,0.10)] backdrop-blur sm:p-7">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.16),transparent_25%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.14),transparent_28%)]" />

              <motion.div
                initial={{ opacity: 0, rotate: -5, y: 18 }}
                animate={{ opacity: 1, rotate: -3, y: 0 }}
                transition={{ duration: 0.55, delay: 0.15 }}
                className="relative z-10 ml-auto w-full max-w-[23rem] rounded-[2rem] border border-white/90 bg-[linear-gradient(135deg,#fff4ef,#ffffff_55%,#f2fbff)] p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-slate-500 shadow-sm">
                    <Compass className="h-3.5 w-3.5 text-rose-500" />
                    Wydanie awaryjne
                  </div>
                  <div className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold text-white">404</div>
                </div>

                <div className="rounded-[1.6rem] border border-white/80 bg-white/92 p-4 shadow-[0_18px_40px_rgba(15,23,42,0.05)]">
                  <div className="mb-3 text-[11px] font-black uppercase tracking-[0.22em] text-rose-500">Okładka miasta</div>
                  <div className="rounded-[1.4rem] bg-[linear-gradient(135deg,#fb7185,#f59e0b_55%,#38bdf8)] p-5 text-white">
                    <div className="text-[10px] font-black uppercase tracking-[0.24em] text-white/70">Love Bydgoszcz</div>
                    <div className="mt-3 text-3xl font-black leading-none">Zgubiony adres.</div>
                    <div className="mt-2 max-w-[12rem] text-sm leading-relaxed text-white/90">
                      Wróć do miasta, które nadal dzieje się tuż obok.
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, rotate: 6, y: 24 }}
                animate={{ opacity: 1, rotate: 3, y: 0 }}
                transition={{ duration: 0.55, delay: 0.22 }}
                className="relative z-20 -mt-12 max-w-[20rem] rounded-[2rem] border border-slate-100 bg-white p-4 shadow-[0_22px_48px_rgba(15,23,42,0.08)]"
              >
                <div className="text-[11px] font-black uppercase tracking-[0.22em] text-sky-500">Co teraz</div>
                <div className="mt-3 space-y-3">
                  <div className="rounded-2xl bg-slate-50 px-4 py-3">
                    <div className="text-sm font-bold text-slate-900">1. Wejdź do aktualności</div>
                    <div className="mt-1 text-xs leading-relaxed text-slate-500">
                      Najszybszy powrót do treści, które żyją teraz.
                    </div>
                  </div>
                  <div className="rounded-2xl bg-slate-50 px-4 py-3">
                    <div className="text-sm font-bold text-slate-900">2. Wpisz temat w wyszukiwarce</div>
                    <div className="mt-1 text-xs leading-relaxed text-slate-500">
                      Miejsce, osoba, wydarzenie lub dział portalu.
                    </div>
                  </div>
                </div>
              </motion.div>

              <div className="relative z-10 mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[1.75rem] border border-slate-100 bg-[linear-gradient(135deg,#fff1f2,#ffffff)] p-4 shadow-sm">
                  <div className="text-[11px] font-black uppercase tracking-[0.24em] text-rose-500">Miasto</div>
                  <div className="mt-2 text-lg font-black text-slate-900">Wróć do Bydgoszczy</div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    Znajdź wiadomości, wydarzenia i inspiracje bez błądzenia po pustych adresach.
                  </p>
                </div>
                <div className="rounded-[1.75rem] border border-slate-100 bg-[linear-gradient(135deg,#eff6ff,#ffffff)] p-4 shadow-sm">
                  <div className="text-[11px] font-black uppercase tracking-[0.24em] text-sky-500">Lifestyle</div>
                  <div className="mt-2 text-lg font-black text-slate-900">Jaśniej i bardziej redakcyjnie</div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    Ten ekran wygląda teraz jak część magazynu, a nie techniczny komunikat.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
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
