import { motion } from "framer-motion";
import { useState } from "react";
import { useNavigate } from "react-router";
import { Home, Search, ArrowLeft, MapPin, Compass, Newspaper, Heart } from "lucide-react";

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
    { label: "Aktualności", href: "/aktualnosci", icon: Newspaper },
    { label: "Miasto", href: "/miasto", icon: MapPin },
    { label: "Kultura", href: "/kultura", icon: Heart },
    { label: "Odkryj", href: "/", icon: Compass },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white overflow-hidden relative flex flex-col items-center justify-center px-4 pt-16">
      {/* Animated background pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />
        {/* Radial glow top */}
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full bg-gradient-radial from-rose-600/20 via-rose-900/10 to-transparent blur-3xl" />
        {/* Radial glow bottom */}
        <div className="absolute -bottom-40 right-1/4 w-[500px] h-[500px] rounded-full bg-gradient-radial from-violet-600/15 via-violet-900/5 to-transparent blur-3xl" />
        {/* Floating orbs */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: `${[80, 120, 60, 100, 70, 90][i]}px`,
              height: `${[80, 120, 60, 100, 70, 90][i]}px`,
              left: `${[10, 75, 30, 85, 55, 20][i]}%`,
              top: `${[15, 25, 65, 70, 40, 80][i]}%`,
              background: `radial-gradient(circle, ${["rgba(244,63,94,0.15)", "rgba(139,92,246,0.12)", "rgba(244,63,94,0.1)", "rgba(99,102,241,0.12)", "rgba(244,63,94,0.08)", "rgba(139,92,246,0.1)"][i]}, transparent)`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 4 + i,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.5,
            }}
          />
        ))}
        {/* Diagonal lines */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
          {[...Array(10)].map((_, i) => (
            <line
              key={i}
              x1={`${i * 12}%`} y1="0"
              x2={`${i * 12 + 20}%`} y2="100%"
              stroke="white" strokeWidth="1"
            />
          ))}
        </svg>
      </div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 text-center max-w-2xl w-full"
      >
        {/* Logo / Brand */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="flex items-center justify-center gap-2 mb-10"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500 to-rose-700 flex items-center justify-center">
            <Heart className="w-4 h-4 text-white fill-white" />
          </div>
          <span className="text-white/60 font-semibold tracking-widest text-sm uppercase">Love Bydgoszcz</span>
        </motion.div>

        {/* 404 Number */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.6, type: "spring", stiffness: 100 }}
          className="relative mb-4"
        >
          <span
            className="text-[160px] sm:text-[200px] font-black leading-none select-none"
            style={{
              background: "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              textShadow: "none",
              filter: "drop-shadow(0 0 60px rgba(244,63,94,0.3))",
            }}
          >
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className="text-[160px] sm:text-[200px] font-black leading-none select-none"
              style={{
                background: "linear-gradient(135deg, #f43f5e 0%, #e11d48 40%, #9f1239 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                opacity: 0.15,
              }}
            >
              404
            </span>
          </div>
        </motion.div>

        {/* Message */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="mb-2"
        >
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            Wybrana strona nie istnieje
          </h1>
          <p className="text-white/40 text-base sm:text-lg leading-relaxed">
            Strona, której szukasz, mogła zostać przeniesiona, usunięta<br className="hidden sm:block" />
            lub nigdy nie istniała. Wróć na stronę główną.
          </p>
        </motion.div>

        {/* Divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="w-16 h-px bg-gradient-to-r from-transparent via-rose-500 to-transparent mx-auto my-8"
        />

        {/* Search */}
        <motion.form
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.5 }}
          onSubmit={handleSearch}
          className="relative mb-8 max-w-md mx-auto"
        >
          <div className="relative flex items-center">
            <Search className="absolute left-4 w-4 h-4 text-white/30 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Szukaj na portalu..."
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white/[0.06] border border-white/[0.08] text-white placeholder-white/25 focus:outline-none focus:border-rose-500/50 focus:bg-white/[0.08] transition-all text-sm backdrop-blur-sm"
            />
            <button
              type="submit"
              className="absolute right-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors"
            >
              Szukaj
            </button>
          </div>
        </motion.form>

        {/* Quick links */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.5 }}
          className="flex flex-wrap items-center justify-center gap-3 mb-10"
        >
          {quickLinks.map((link, i) => {
            const Icon = link.icon;
            return (
              <motion.a
                key={link.href}
                href={link.href}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7 + i * 0.05 }}
                whileHover={{ scale: 1.05, y: -2 }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.05] border border-white/[0.07] text-white/60 hover:text-white hover:bg-white/[0.1] hover:border-white/[0.15] transition-all text-sm font-medium backdrop-blur-sm"
              >
                <Icon className="w-3.5 h-3.5" />
                {link.label}
              </motion.a>
            );
          })}
        </motion.div>

        {/* Back + Home buttons */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="flex items-center justify-center gap-3"
        >
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl border border-white/10 text-white/50 hover:text-white hover:border-white/20 transition-all text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Wróć
          </button>
          <a
            href="/"
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-semibold text-sm transition-all shadow-lg shadow-rose-900/30"
          >
            <Home className="w-4 h-4" />
            Strona główna
          </a>
        </motion.div>
      </motion.div>

      {/* Bottom label */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1, duration: 0.5 }}
        className="absolute bottom-6 text-white/15 text-xs tracking-widest uppercase"
      >
        lovebydgoszcz.pl
      </motion.p>
    </div>
  );
}