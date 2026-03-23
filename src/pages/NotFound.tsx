import { motion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, CalendarDays, Home, MapPin, Newspaper, Search, Sparkles } from "lucide-react";

const quickLinks = [
  { label: "Aktualności", href: "/aktualizacje", icon: Newspaper },
  { label: "Wydarzenia", href: "/wydarzenia", icon: CalendarDays },
  { label: "Miasto", href: "/miasto", icon: MapPin },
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
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#fffdf9_0%,#ffffff_46%,#f7fbff_100%)] text-slate-900">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-16 h-32 w-32 rounded-full bg-amber-200/35 blur-3xl" />
        <div className="absolute right-[10%] top-20 h-36 w-36 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.14),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(14,165,233,0.12),transparent_28%)]" />
      </div>

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-4xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full rounded-[2.5rem] border border-white/80 bg-white/82 p-6 text-center shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur sm:p-8"
        >
          <div className="mb-6 flex flex-col items-center gap-4">
            <img src="/logo-love-bydgoszcz.png" alt="Love Bydgoszcz" className="h-14 w-auto object-contain sm:h-16" />
            <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white px-4 py-2 text-[11px] font-black uppercase tracking-[0.24em] text-rose-600 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Strona 404
            </div>
          </div>

          <div className="text-[5rem] font-black leading-none tracking-[-0.08em] text-slate-900 sm:text-[6.5rem]">404</div>
          <h1 className="mt-4 text-3xl font-black leading-tight text-slate-900 sm:text-4xl">
            Nie znaleziono tej strony.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Link może być nieaktualny albo treść została przeniesiona. Wróć na stronę główną lub wyszukaj temat,
            którego szukasz.
          </p>

          <form onSubmit={handleSearch} className="mx-auto mt-8 max-w-2xl">
            <div className="flex flex-col gap-3 rounded-[2rem] border border-slate-200 bg-slate-50/90 p-3 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Szukaj na portalu..."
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

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5"
            >
              <ArrowLeft className="h-4 w-4" />
              Wróć
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-orange-400 to-amber-400 px-5 py-3 text-sm font-bold text-white shadow-[0_18px_40px_rgba(244,114,182,0.22)] transition-all hover:-translate-y-0.5"
            >
              <Home className="h-4 w-4" />
              Strona główna
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className="flex items-center gap-3 rounded-[1.5rem] border border-slate-200 bg-white px-4 py-4 text-left shadow-sm transition-all hover:-translate-y-1 hover:bg-slate-50"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100">
                    <Icon className="h-5 w-5 text-slate-700" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-slate-900">{link.label}</div>
                    <div className="text-xs text-slate-500">Przejdź do sekcji</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
