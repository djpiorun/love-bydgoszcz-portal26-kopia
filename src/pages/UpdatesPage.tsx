import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Zap, MapPin, Link2, ArrowLeft, Filter } from "lucide-react";
import { Link } from "react-router";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion } from "framer-motion";
import { useState } from "react";

const CATEGORY_LABELS: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
  bydgoszczanie: "Bydgoszczanie",
  medyczna: "Medycyna",
};

const CATEGORY_COLORS: Record<string, string> = {
  miasto: "bg-blue-100 text-blue-700",
  rozrywka: "bg-pink-100 text-pink-700",
  kultura: "bg-purple-100 text-purple-700",
  biznes: "bg-green-100 text-green-700",
  gastronomia: "bg-orange-100 text-orange-700",
  bydgoszczanie: "bg-cyan-100 text-cyan-700",
  medyczna: "bg-teal-100 text-teal-700",
};

const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS);

export default function UpdatesPage() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const updates = useQuery(api.updates.list, activeCategory ? { category: activeCategory as any } : {});

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return {
      time: d.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" }),
      date: d.toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" }),
    };
  };

  // Group updates by date
  const grouped: Record<string, typeof updates> = {};
  if (updates) {
    for (const upd of updates) {
      const dateKey = new Date(upd.publishedAt).toLocaleDateString("pl-PL", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
      if (!grouped[dateKey]) grouped[dateKey] = [];
      grouped[dateKey]!.push(upd);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: `linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
          }}
        />
        {/* Gradient blobs */}
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-amber-400/10 rounded-full blur-[120px] -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-orange-300/10 rounded-full blur-[100px] translate-x-1/3" />
        <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-yellow-300/10 rounded-full blur-[80px] translate-y-1/3" />
      </div>

      <Navbar />
      <div className="relative z-10 pt-28 pb-16 max-w-2xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Strona główna
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-amber-500 rounded-3xl flex items-center justify-center shadow-lg shadow-amber-200">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900">Aktualizacje</h1>
              <p className="text-slate-500 mt-0.5">Bieżące informacje z Bydgoszczy</p>
            </div>
          </div>
        </motion.div>

        {/* Category filter */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 mb-3">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Filtruj</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCategory(null)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
                activeCategory === null
                  ? "bg-amber-500 text-white shadow-sm shadow-amber-200"
                  : "bg-white border border-slate-200 text-slate-600 hover:border-amber-300 hover:text-amber-600"
              }`}
            >
              Wszystkie
            </button>
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
                  activeCategory === cat
                    ? "bg-amber-500 text-white shadow-sm shadow-amber-200"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-amber-300 hover:text-amber-600"
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Content */}
        {!updates ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-3xl border border-slate-200 h-28" />
            ))}
          </div>
        ) : updates.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <Zap className="w-14 h-14 mx-auto mb-4 opacity-20" />
            <p className="font-semibold text-lg">Brak aktualizacji</p>
            <p className="text-sm mt-1">
              {activeCategory ? "Brak aktualizacji w tej kategorii" : "Sprawdź ponownie później"}
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(grouped).map(([dateKey, dayUpdates], gi) => (
              <motion.div
                key={dateKey}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: gi * 0.05 }}
              >
                {/* Date header */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider px-3 py-1 bg-white border border-slate-200 rounded-full shadow-sm">
                    {dateKey}
                  </span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                {/* Updates for this day */}
                <div className="relative pl-6">
                  {/* Vertical line */}
                  <div className="absolute left-2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-amber-400 via-amber-300 to-amber-100" />

                  <div className="space-y-4">
                    {(dayUpdates || []).map((upd, i) => {
                      const { time } = formatTime(upd.publishedAt);
                      return (
                        <motion.div
                          key={upd._id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.04 }}
                          className="relative"
                        >
                          {/* Timeline dot */}
                          <div className="absolute -left-[18px] top-5 w-3 h-3 rounded-full bg-amber-500 border-2 border-white shadow-sm" />

                          <div className="bg-white/80 backdrop-blur-sm rounded-3xl border border-slate-200/80 shadow-sm p-5 hover:shadow-md hover:bg-white transition-all hover:-translate-y-0.5">
                            {/* Time + category */}
                            <div className="flex items-center gap-2 mb-3 flex-wrap">
                              <span className="text-xl font-black text-amber-500">{time}</span>
                              {upd.category && (
                                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${CATEGORY_COLORS[upd.category] || "bg-slate-100 text-slate-600"}`}>
                                  {CATEGORY_LABELS[upd.category] || upd.category}
                                </span>
                              )}
                            </div>

                            {/* Title */}
                            <p className="font-black text-slate-900 text-lg leading-snug">{upd.title}</p>

                            {/* Description */}
                            {upd.description && (
                              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{upd.description}</p>
                            )}

                            {/* Media */}
                            {upd.mediaUrl && upd.mediaType === "image" && (
                              <img
                                src={upd.mediaUrl}
                                alt={upd.title}
                                className="mt-3 rounded-2xl w-full max-h-64 object-cover"
                              />
                            )}
                            {upd.mediaUrl && upd.mediaType === "video" && (
                              <video src={upd.mediaUrl} controls className="mt-3 rounded-2xl w-full" />
                            )}

                            {/* Location */}
                            {upd.location && (
                              <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                                {upd.location}
                              </p>
                            )}

                            {/* Link */}
                            {upd.linkUrl && (
                              <a
                                href={upd.linkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 mt-3 text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 px-4 py-2 rounded-xl transition-colors shadow-sm shadow-amber-200"
                              >
                                <Link2 className="w-3.5 h-3.5" />
                                {upd.linkLabel || "Zobacz więcej"}
                              </a>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}