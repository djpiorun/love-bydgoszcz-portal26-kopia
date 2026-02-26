import { motion } from "framer-motion";
import { Calendar, MapPin, Ticket, Heart, Clock, ArrowRight } from "lucide-react";
import { useState } from "react";

const categoryColors: Record<string, string> = {
  miasto: "bg-blue-500",
  rozrywka: "bg-purple-500",
  kultura: "bg-amber-500",
  biznes: "bg-emerald-500",
  gastronomia: "bg-orange-500",
};

const categoryLabels: Record<string, string> = {
  miasto: "Miasto",
  rozrywka: "Rozrywka",
  kultura: "Kultura",
  biznes: "Biznes",
  gastronomia: "Gastronomia",
};

interface EventCardProps {
  event: {
    _id: string;
    title: string;
    description: string;
    category: string;
    imageUrl?: string;
    location: string;
    startDate: number;
    endDate?: number;
    price?: string;
    organizer?: string;
  };
  index?: number;
}

function formatEventDate(ts: number) {
  return new Date(ts).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getDaysUntil(ts: number) {
  const diff = ts - Date.now();
  const days = Math.ceil(diff / 86400000);
  if (days === 0) return "Dziś";
  if (days === 1) return "Jutro";
  if (days <= 7) return `Za ${days} dni`;
  return null;
}

export default function EventCard({ event, index = 0 }: EventCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const dateStr = event.endDate
    ? `${formatEventDate(event.startDate)} – ${formatEventDate(event.endDate)}`
    : formatEventDate(event.startDate);
  const daysUntil = getDaysUntil(event.startDate);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="group relative overflow-hidden rounded-2xl bg-card border border-border shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col h-full"
    >
      {event.imageUrl && (
        <div className="relative h-48 overflow-hidden shrink-0">
          <img
            src={event.imageUrl}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          
          {/* Category */}
          <div className="absolute top-3 left-3">
            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full text-white ${categoryColors[event.category]} shadow-lg`}>
              {categoryLabels[event.category]}
            </span>
          </div>

          {/* Price */}
          {event.price && (
            <div className="absolute top-3 right-3">
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/90 text-foreground shadow-lg flex items-center gap-1">
                <Ticket className="w-2.5 h-2.5 text-primary" />
                {event.price}
              </span>
            </div>
          )}

          {/* Days until badge */}
          {daysUntil && (
            <div className="absolute bottom-3 left-3">
              <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-primary text-white shadow-lg">
                {daysUntil}
              </span>
            </div>
          )}

          {/* Favorite */}
          <button
            className={`absolute bottom-3 right-3 w-8 h-8 flex items-center justify-center rounded-full backdrop-blur-md transition-all ${
              isFavorite ? "bg-red-500 text-white" : "bg-white/20 text-white opacity-0 group-hover:opacity-100"
            }`}
            onClick={(e) => { e.stopPropagation(); setIsFavorite(!isFavorite); }}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-white" : ""}`} />
          </button>
        </div>
      )}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-base leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2">
          {event.title}
        </h3>
        <p className="text-xs text-muted-foreground line-clamp-2 mb-4 flex-1">{event.description}</p>
        <div className="space-y-1.5 text-xs text-muted-foreground mt-auto">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>{dateStr}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
          {event.organizer && (
            <span className="text-[10px] text-muted-foreground">{event.organizer}</span>
          )}
          <span className="text-xs text-primary font-semibold flex items-center gap-1 ml-auto group-hover:gap-2 transition-all">
            Szczegóły <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </motion.div>
  );
}