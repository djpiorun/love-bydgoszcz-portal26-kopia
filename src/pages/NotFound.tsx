import { motion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Home, Search } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

export default function NotFound() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/szukaj?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  if (isMobile) {
    return (
      <div
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden text-center"
        style={{
          paddingBottom: "calc(5.5rem + env(safe-area-inset-bottom,0px))",
          paddingTop: "calc(4.5rem + env(safe-area-inset-top,0px))",
          background: "linear-gradient(160deg, hsl(var(--background)) 0%, hsl(var(--muted)/0.3) 50%, hsl(var(--background)) 100%)",
        }}
      >
        {/* Background decorative shapes */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* Ambient color blobs */}
          <div
            className="absolute -left-24 top-[6%] h-72 w-72 rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(239,68,68,0.07) 0%, transparent 70%)" }}
          />
          <div
            className="absolute -right-20 bottom-[10%] h-64 w-64 rounded-full blur-3xl"
            style={{ background: "radial-gradient(circle, rgba(59,130,246,0.07) 0%, transparent 70%)" }}
          />
          <div
            className="absolute left-[20%] top-[48%] h-48 w-48 rounded-full blur-2xl"
            style={{ background: "radial-gradient(circle, rgba(245,158,11,0.05) 0%, transparent 70%)" }}
          />

          {/* Decorative rings */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
            className="absolute left-1/2 top-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ border: "1px solid hsl(var(--border)/0.07)" }}
          />
          <div
            className="absolute left-1/2 top-1/2 h-[270px] w-[270px] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ border: "1px dashed hsl(var(--border)/0.1)" }}
          />

          {/* Floating dots */}
          <motion.div
            animate={{ y: [-10, 10, -10] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-[14%] top-[28%] h-2.5 w-2.5 rounded-full"
            style={{ background: "rgba(239,68,68,0.25)" }}
          />
          <motion.div
            animate={{ y: [8, -8, 8] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 0.7 }}
            className="absolute right-[16%] top-[32%] h-2 w-2 rounded-full"
            style={{ background: "rgba(59,130,246,0.3)" }}
          />
          <motion.div
            animate={{ y: [-6, 6, -6] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 1.4 }}
            className="absolute left-[58%] bottom-[28%] h-1.5 w-1.5 rounded-full"
            style={{ background: "rgba(245,158,11,0.3)" }}
          />
          <motion.div
            animate={{ y: [5, -5, 5], x: [-3, 3, -3] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute left-[22%] bottom-[35%] h-3 w-3 rounded-[0.4rem]"
            style={{ background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.2)" }}
          />
        </div>

        <div className="relative z-10 flex flex-col items-center px-6 w-full max-w-sm mx-auto">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mb-8"
          >
            <img
              src="/logo-love-bydgoszcz.png"
              alt="Love Bydgoszcz"
              className="h-9 w-auto object-contain"
              onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          </motion.div>

          {/* 404 visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="relative mb-7"
          >
            {/* Outer glow ring */}
            <div
              className="absolute inset-0 rounded-full blur-2xl scale-[1.4] -z-10"
              style={{ background: "radial-gradient(circle, rgba(239,68,68,0.12) 0%, transparent 70%)" }}
            />
            <div
              className="relative flex h-[8rem] w-[8rem] items-center justify-center rounded-full"
              style={{
                background: "hsl(var(--card))",
                border: "1.5px solid hsl(var(--border)/0.35)",
                boxShadow: "0 24px 64px -20px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.06)",
              }}
            >
              {/* Inner dashed ring */}
              <div
                className="absolute inset-4 rounded-full"
                style={{ border: "1px dashed hsl(var(--border)/0.3)" }}
              />
              {/* Radial gradient inside */}
              <div
                className="absolute inset-0 rounded-full"
                style={{ background: "radial-gradient(circle at 35% 35%, rgba(239,68,68,0.06) 0%, transparent 60%)" }}
              />
              <span
                className="relative text-[2.8rem] font-black leading-none tracking-[-0.08em]"
                style={{ color: "hsl(var(--foreground))" }}
              >
                404
              </span>
            </div>
          </motion.div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="mb-6"
          >
            <h1
              className="mb-2 text-[22px] font-black tracking-tight leading-tight"
              style={{ color: "hsl(var(--foreground))" }}
            >
              Nie znaleziono strony
            </h1>
            <p
              className="text-[13px] leading-relaxed max-w-[240px] mx-auto"
              style={{ color: "hsl(var(--muted-foreground))" }}
            >
              Link może być nieaktualny lub treść została przeniesiona.
            </p>
          </motion.div>

          {/* Search */}
          <motion.form
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.24 }}
            onSubmit={handleSearch}
            className="mb-5 w-full"
          >
            <div
              className="flex items-center gap-2 px-3.5"
              style={{
                borderRadius: "1.25rem",
                border: "1px solid hsl(var(--border)/0.4)",
                background: "hsl(var(--card))",
                boxShadow: "0 4px 20px -8px rgba(0,0,0,0.1)",
              }}
            >
              <Search className="h-4 w-4 shrink-0" style={{ color: "hsl(var(--muted-foreground)/0.6)" }} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Szukaj na portalu..."
                className="h-11 flex-1 bg-transparent text-[13px] font-medium outline-none"
                style={{ color: "hsl(var(--foreground))" }}
              />
            </div>
          </motion.form>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.3 }}
            className="flex gap-2.5 w-full"
          >
            <button
              onClick={() => navigate(-1)}
              className="flex flex-1 items-center justify-center gap-1.5 py-2.5 text-[12px] font-bold active:scale-95 transition-all duration-150"
              style={{
                borderRadius: "1.1rem",
                border: "1px solid hsl(var(--border)/0.4)",
                background: "hsl(var(--card)/0.8)",
                color: "hsl(var(--foreground)/0.65)",
                boxShadow: "0 2px 8px -4px rgba(0,0,0,0.08)",
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Wróć
            </button>
            <Link
              to="/"
              className="flex flex-1 items-center justify-center gap-1.5 py-2.5 text-[12px] font-bold active:scale-95 transition-all duration-150"
              style={{
                borderRadius: "1.1rem",
                background: "linear-gradient(135deg, #ef4444, #f97316)",
                color: "#ffffff",
                boxShadow: "0 8px 24px -8px rgba(239,68,68,0.45)",
              }}
            >
              <Home className="h-3.5 w-3.5" />
              Strona główna
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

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
              onError={e => { (e.target as HTMLImageElement).src = "/logo.png"; }}
            />

            <h1 className="text-3xl font-black leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Nie znaleziono tej strony.
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
              Link może być nieaktualny albo treść została przeniesiona. Wróć na stronę główną lub skorzystaj z wyszukiwarki.
            </p>

            <form onSubmit={handleSearch} className="mx-auto mt-7 max-w-xl lg:mx-0">
              <div className="flex flex-col gap-3 rounded-[1.75rem] border border-slate-200 bg-white/90 p-3 shadow-[0_18px_50px_rgba(15,23,42,0.06)] sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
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