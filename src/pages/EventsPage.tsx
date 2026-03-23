import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import { Calendar, MapPin, Music, Sparkles, Ticket } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EventCard from "@/components/EventCard";
import { api } from "@/convex/_generated/api";

type EventFilter = "all" | "today" | "weekend" | "free";

export default function EventsPage() {
  const events = useQuery(api.events.getUpcoming, { limit: 60 });
  const [activeFilter, setActiveFilter] = useState<EventFilter>("all");

  const filters: { key: EventFilter; label: string }[] = [
    { key: "all", label: "Wszystkie" },
    { key: "today", label: "Dziś" },
    { key: "weekend", label: "Weekend" },
    { key: "free", label: "Darmowe" },
  ];

  const filteredEvents = useMemo(() => {
    if (!events) return [];

    return events.filter((event) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "free") {
        const price = event.price?.toLowerCase() || "";
        return price.includes("bezpłat") || price.includes("darmow") || event.price === "0";
      }
      if (activeFilter === "today") {
        const today = new Date();
        const eventDate = new Date(event.startDate);
        return eventDate.toDateString() === today.toDateString();
      }
      if (activeFilter === "weekend") {
        const eventDate = new Date(event.startDate);
        const day = eventDate.getDay();
        return day === 0 || day === 6;
      }
      return true;
    });
  }, [events, activeFilter]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <section className="relative overflow-hidden border-b border-slate-200 bg-[linear-gradient(180deg,#fff8f4_0%,#ffffff_55%,#f8fbff_100%)] pt-28 pb-12">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-[8%] top-16 h-36 w-36 rounded-full bg-amber-200/35 blur-3xl" />
          <div className="absolute right-[10%] top-10 h-40 w-40 rounded-full bg-fuchsia-200/30 blur-3xl" />
          <div className="absolute left-[28%] bottom-8 h-28 w-28 rounded-full bg-sky-200/30 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-3xl"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/85 px-4 py-2 text-[11px] font-black uppercase tracking-[0.24em] text-fuchsia-600 shadow-sm backdrop-blur">
              <Sparkles className="h-3.5 w-3.5" />
              Kalendarz miasta
            </div>

            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="mb-4 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500 to-orange-400 text-white shadow-[0_18px_40px_rgba(217,70,239,0.22)]">
                    <Music className="h-7 w-7" />
                  </div>
                  <div>
                    <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">Wydarzenia</h1>
                    <p className="mt-1 text-sm font-medium text-slate-500 sm:text-base">
                      Koncerty, spotkania, wystawy i rzeczy, które dzieją się właśnie w Bydgoszczy.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 text-sm text-slate-600">
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-2 shadow-sm">
                    <Calendar className="h-4 w-4 text-fuchsia-500" />
                    Nadchodzące terminy
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-2 shadow-sm">
                    <MapPin className="h-4 w-4 text-sky-500" />
                    Lokalne miejsca
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-2 shadow-sm">
                    <Ticket className="h-4 w-4 text-amber-500" />
                    Darmowe i biletowane
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.05 }}
          className="mb-6 flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-4 shadow-[0_18px_40px_rgba(15,23,42,0.05)] sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-black text-slate-900">Filtruj wydarzenia</h2>
              <p className="text-sm text-slate-500">Wybierz widok, który najlepiej pasuje do Twojego planu dnia.</p>
            </div>
            <div className="rounded-2xl bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-600">
              {filteredEvents.length} wydarzeń
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.key}
                onClick={() => setActiveFilter(filter.key)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
                  activeFilter === filter.key
                    ? "bg-slate-900 text-white shadow-lg shadow-slate-900/10"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </motion.div>

        {!events ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="h-72 animate-pulse rounded-[1.75rem] bg-slate-200/70" />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-[2rem] border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-sm"
          >
            <Calendar className="mx-auto mb-4 h-12 w-12 text-slate-300" />
            <h3 className="text-lg font-black text-slate-900">Brak wydarzeń dla tego filtra</h3>
            <p className="mt-2 text-sm text-slate-500">Zmień filtr i sprawdź inne terminy.</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event, index) => (
              <EventCard key={event._id} event={event} index={index} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
