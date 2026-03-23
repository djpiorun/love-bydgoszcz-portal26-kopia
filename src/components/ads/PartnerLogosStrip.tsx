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
      <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.82),rgba(255,250,240,0.92)_48%,rgba(255,255,255,0.78))] p-5 shadow-[0_24px_70px_rgba(15,23,42,0.08)] backdrop-blur-sm">
        <div className="pointer-events-none absolute right-0 top-0 h-28 w-28 translate-x-1/4 -translate-y-1/4 rounded-full bg-amber-200/45 blur-3xl" />
        <div className="pointer-events-none absolute left-0 bottom-0 h-24 w-24 -translate-x-1/4 translate-y-1/4 rounded-full bg-sky-200/35 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.16]" style={{ backgroundImage: "linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px)", backgroundSize: "26px 26px" }} />

        <div className="relative z-10 mb-4 flex items-center gap-3">
          <div className="rounded-full border border-amber-200 bg-white/80 px-3 py-1 text-[11px] font-black uppercase tracking-[0.22em] text-amber-700 shadow-sm">
            Partnerzy
          </div>
          <h3 className="text-sm font-black uppercase tracking-[0.22em] text-slate-600">{title}</h3>
          <div className="h-px flex-1 bg-gradient-to-r from-amber-200 via-slate-200 to-transparent" />
        </div>

        <div className="relative z-10 overflow-hidden rounded-[1.5rem] border border-white/80 bg-white/75">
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
                className="flex h-16 min-w-[140px] items-center justify-center rounded-xl border border-slate-200/80 bg-white px-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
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
      </div>
    </section>
  );
}
