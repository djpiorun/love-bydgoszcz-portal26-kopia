import { motion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, CalendarDays, Home, MapPin, Search } from "lucide-react";

const quickLinks = [
  { label: "Strona główna", href: "/", icon: Home },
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
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#fffdf9_0%,#ffffff_52%,#f7fbff_100%)] text-slate-900">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-16 h-32 w-32 rounded-full bg-amber-200/35 blur-3xl" />
        <div className="absolute right-[12%] top-20 h-40 w-40 rounded-full bg-sky-200/30 blur-3xl" />
        <div className="absolute bottom-12 left-[24%] h-32 w-32 rounded-full bg-rose-100/50 blur-3xl" />
      </div>

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl items-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="order-2 text-center lg:order-1 lg:text-left"
          >
            <img
              src="/logo-love-bydgoszcz.png"
              alt="Love Bydgoszcz"
              className="mx-auto mb-6 h-14 w-auto object-contain sm:h-16 lg:mx-0"
            />

            <h1 className="text-3xl font-black leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Nie znaleziono tej strony.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
              Link może być nieaktualny albo treść została przeniesiona. Wróć na stronę główną
              lub skorzystaj z wyszukiwarki.
            </p>

            <form onSubmit={handleSearch} className="mx-auto mt-7 max-w-xl lg:mx-0">
              <div className="flex flex-col gap-3 rounded-[1.75rem] border border-slate-200 bg-white/90 p-3 shadow-[0_18px_50px_rgba(15,23,42,0.06)] sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Szukaj na portalu..."
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-rose-300 focus:bg-white focus:ring-4 focus:ring-rose-100"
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

            <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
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
                    className="flex items-center gap-3 rounded-[1.4rem] border border-slate-200 bg-white px-4 py-4 text-left shadow-sm transition-all hover:-translate-y-1 hover:bg-slate-50"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100">
                      <Icon className="h-4.5 w-4.5 text-slate-700" />
                    </div>
                    <span className="text-sm font-bold text-slate-900">{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="order-1 flex items-center justify-center lg:order-2 lg:justify-end"
          >
            <div className="relative flex h-[15rem] w-[15rem] items-center justify-center rounded-full border border-white/80 bg-white/75 shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur sm:h-[18rem] sm:w-[18rem] lg:h-[24rem] lg:w-[24rem]">
              <div className="absolute inset-5 rounded-full border border-dashed border-slate-200" />
              <div className="text-[4.5rem] font-black leading-none tracking-[-0.08em] text-slate-900 sm:text-[5.5rem] lg:text-[7.5rem]">
                404
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
