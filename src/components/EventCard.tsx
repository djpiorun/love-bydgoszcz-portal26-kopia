import { motion } from "framer-motion";
import { Calendar, MapPin, Ticket, Clock, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const categoryColors: Record<string, string> = {
  miasto: "bg-blue-100 text-blue-700 border-blue-200",
  rozrywka: "bg-purple-100 text-purple-700 border-purple-200",
  kultura: "bg-amber-100 text-amber-700 border-amber-200",
  biznes: "bg-green-100 text-green-700 border-green-200",
  gastronomia: "bg-orange-100 text-orange-700 border-orange-200",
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

export default function EventCard({ event, index = 0 }: EventCardProps) {
  const [isFavorite, setIsFavorite] = useState(false);
  const dateStr = event.endDate
    ? `${formatEventDate(event.startDate)} – ${formatEventDate(event.endDate)}`
    : formatEventDate(event.startDate);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="group relative overflow-hidden rounded-2xl bg-card border border-border shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col h-full"
    >
      {event.imageUrl && (
        <div className="relative h-48 sm:h-52 overflow-hidden shrink-0">
          <img
            src={event.imageUrl}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <div className="absolute top-3 left-3">
            <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${categoryColors[event.category]}`}>
              {categoryLabels[event.category]}
            </span>
          </div>
          {event.price && (
            <div className="absolute top-3 right-3 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 shadow-md">
              <Ticket className="w-3 h-3" />
              {event.price}
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="absolute bottom-3 right-3 bg-white/20 hover:bg-white/40 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={(e) => {
              e.stopPropagation();
              setIsFavorite(!isFavorite);
            }}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
          </Button>
        </div>
      )}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-bold text-base leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-2">
          {event.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{event.description}</p>
        <div className="space-y-1.5 text-xs text-muted-foreground mt-auto">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-primary" />
            <span>{dateStr}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
