import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Handshake } from "lucide-react";

interface PartnerLogosStripProps {
  title?: string;
  className?: string;
  maxItems?: number;
}

export default function PartnerLogosStrip({ title = "Partnerzy portalu", className = "", maxItems = 8 }: PartnerLogosStripProps) {
  const partners = useQuery(api.ads.getPartnerLogos, { limit: maxItems });

  if (partners === undefined) return null;
  if (partners.length === 0) return null;

  return (
    <div className={`py-8 ${className}`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
          <Handshake className="w-4 h-4 text-slate-500" />
        </div>
        <h3 className="text-sm font-black uppercase tracking-widest text-slate-500">{title}</h3>
        <div className="flex-1 h-px bg-slate-200"></div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-4">
        {partners.map((partner, i) => (
          <motion.a
            key={partner._id}
            href={partner.website || "#"}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="group flex items-center justify-center p-3 bg-white border border-slate-100 rounded-xl hover:shadow-md hover:border-slate-300 transition-all duration-300 min-w-[100px]"
          >
            {partner.logoUrl ? (
              <img
                src={partner.logoUrl}
                alt={partner.name}
                className="max-h-10 max-w-[120px] w-auto object-contain grayscale group-hover:grayscale-0 transition-all duration-300"
                onError={(e) => {
                  const el = e.target as HTMLImageElement;
                  el.style.display = "none";
                  const parent = el.parentElement;
                  if (parent) {
                    parent.innerHTML = `<span class="text-xs font-bold text-slate-600">${partner.name}</span>`;
                  }
                }}
              />
            ) : (
              <span className="text-xs font-bold text-slate-600">{partner.name}</span>
            )}
          </motion.a>
        ))}
      </div>
    </div>
  );
}
