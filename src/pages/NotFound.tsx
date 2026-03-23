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
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <div className="mb-6 flex items-center gap-4">
              <img src="/logo-love-bydgoszcz.png" alt="Love Bydgoszcz" className="h-14 w-auto object-contain sm:h-16" />
              <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/80 px-4 py-2 text-[11px] font-black uppercase tracking-[0.24em] text-rose-600 shadow-[0_14px_40px_rgba(15,23,42,0.06)] backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                Portal lifestyle
              </div>
            </div>

            <div className="mb-6">
              <div className="text-[5.5rem] font-black leading-none tracking-[-0.08em] text-slate-900 sm:text-[7rem] lg:text-[8rem]">
                404
              </div>
              <h1 className="mt-3 max-w-xl text-3xl font-black leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
                Ta strona zgubiła rytm miasta.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Wygląda na to, że link jest nieaktualny albo treść została przeniesiona. Zamiast pustego końca trasy,
                wróćmy do aktualności, kultury i miejsc, które właśnie żyją.
              </p>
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
            <div className="relative overflow-hidden rounded-[2.5rem] border border-white/80 bg-white/88 p-5 shadow-[0_30px_80px_rgba(15,23,42,0.10)] backdrop-blur sm:p-7">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(251,191,36,0.14),transparent_25%),radial-gradient(circle_at_bottom_left,rgba(14,165,233,0.12),transparent_28%)]" />

              <div className="relative mb-6 rounded-[2rem] bg-[linear-gradient(135deg,rgba(255,248,240,0.98),rgba(255,255,255,0.96)_45%,rgba(240,249,255,0.96))] p-5 sm:p-6">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-slate-500 shadow-sm">
                  <Compass className="h-3.5 w-3.5 text-rose-500" />
                  Portal lifestyle
                </div>
                <div className="rounded-[1.75rem] border border-white/80 bg-white/92 p-5 shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-black text-slate-900">Co możesz zrobić teraz?</div>
                      <div className="text-xs text-slate-500">Najkrótsza droga z powrotem do treści.</div>
                    </div>
                    <div className="rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold text-rose-600">404</div>
                  </div>

                  <div className="space-y-3">
                    <div className="rounded-2xl bg-slate-50 px-4 py-3">
                      <div className="text-sm font-bold text-slate-900">1. Wróć do aktualności</div>
                      <div className="mt-1 text-xs leading-relaxed text-slate-500">
                        Najnowsze wiadomości i wydarzenia z miasta są najbliżej strony głównej.
                      </div>
                    </div>
                    <div className="rounded-2xl bg-slate-50 px-4 py-3">
                      <div className="text-sm font-bold text-slate-900">2. Skorzystaj z wyszukiwarki</div>
                      <div className="mt-1 text-xs leading-relaxed text-slate-500">
                        Wpisz temat, nazwę miejsca, osobę lub dział portalu.
                      </div>
                    </div>
                    <div className="rounded-2xl bg-slate-50 px-4 py-3">
                      <div className="text-sm font-bold text-slate-900">3. Odkryj inne sekcje</div>
                      <div className="mt-1 text-xs leading-relaxed text-slate-500">
                        Kultura, miasto, lifestyle i lokalne rekomendacje nadal czekają obok.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative grid gap-3 sm:grid-cols-2">
                <div className="rounded-[1.75rem] border border-slate-100 bg-[linear-gradient(135deg,#fff1f2,#ffffff)] p-4">
                  <div className="text-[11px] font-black uppercase tracking-[0.24em] text-rose-500">Miasto</div>
                  <div className="mt-2 text-lg font-black text-slate-900">Wróć do Bydgoszczy</div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    Znajdź wiadomości, wydarzenia i inspiracje bez błądzenia po pustych adresach.
                  </p>
                </div>
                <div className="rounded-[1.75rem] border border-slate-100 bg-[linear-gradient(135deg,#eff6ff,#ffffff)] p-4">
                  <div className="text-[11px] font-black uppercase tracking-[0.24em] text-sky-500">Lifestyle</div>
                  <div className="mt-2 text-lg font-black text-slate-900">Spokojny, jasny kierunek</div>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    Ekran 404 jest teraz częścią portalu, a nie oderwanym ciemnym widokiem.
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
