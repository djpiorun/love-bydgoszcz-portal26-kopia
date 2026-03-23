import { useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";

interface PartnerLogosStripProps {
  title?: string;
  className?: string;
  maxItems?: number;
}

export default function PartnerLogosStrip({ title = "Partnerzy portalu", className = "", maxItems = 8 }: PartnerLogosStripProps) {
  const partners = useQuery(api.ads.getPartnerLogos, { limit: maxItems });

  const marqueePartners = useMemo(() => {
    if (!partners || partners.length === 0) return [];
    return [...partners, ...partners];
  }, [partners]);

  if (partners === undefined) return null;
  if (partners.length === 0) return null;

  return (
    <section className={`py-5 ${className}`}>
      <div className="mb-3 flex items-center gap-3">
        <h3 className="text-sm font-black uppercase tracking-[0.22em] text-slate-500">{title}</h3>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 26, ease: "linear", repeat: Infinity }}
          className="flex w-max items-center gap-3 px-4 py-3"
        >
          {marqueePartners.map((partner, index) => (
            <a
              key={`${partner._id}-${index}`}
              href={partner.website || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-16 min-w-[140px] items-center justify-center rounded-xl border border-slate-200 bg-white px-4 transition-colors hover:border-slate-300"
            >
              {partner.logoUrl ? (
                <img
                  src={partner.logoUrl}
                  alt={partner.name}
                  className="max-h-10 w-auto max-w-[140px] object-contain"
                  onError={(e) => {
                    const el = e.target as HTMLImageElement;
                    el.style.display = "none";
                  }}
                />
              ) : (
                <span className="truncate text-xs font-bold text-slate-700">{partner.name}</span>
              )}
            </a>
          ))}
        </motion.div>
      </div>
    </section>
  );
}