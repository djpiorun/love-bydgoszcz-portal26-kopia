import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import EventCard from "@/components/EventCard";
import { Music, Calendar } from "lucide-react";

type EventFilter = "all" | "today" | "weekend" | "free";

export default function EventsSection() {
  const events = useQuery(api.events.getUpcoming, { limit: 6 });
  const [activeFilter, setActiveFilter] = useState<EventFilter>("all");

  const filters: { key: EventFilter; label: string }[] = [
    { key: "all", label: "Wszystkie" },
    { key: "today", label: "Dziś" },
    { key: "weekend", label: "Weekend" },
    { key: "free", label: "Darmowe" },
  ];

  const filteredEvents = events?.filter((event) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "free") return event.price?.toLowerCase().includes("bezpłat") || event.price?.toLowerCase().includes("darmow") || event.price === "0";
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

  return (
    <section id="wydarzenia" className="py-12 bg-muted/30 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
              <Music className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-xl font-black">Nadchodzące Wydarzenia</h2>
              <p className="text-xs text-muted-foreground">Co dzieje się w Bydgoszczy</p>
            </div>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  activeFilter === f.key
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "bg-background border border-border hover:bg-muted text-foreground"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </motion.div>

        {!events ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 rounded-2xl bg-muted animate-pulse" />
            ))}
          </div>
        ) : filteredEvents && filteredEvents.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 text-muted-foreground"
          >
            <Calendar className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="font-semibold text-sm">Brak wydarzeń w tej kategorii</p>
            <p className="text-xs mt-1">Sprawdź inne filtry</p>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFilter}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {(filteredEvents ?? events ?? []).map((event, i) => (
                <EventCard key={event._id} event={event} index={i} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
