import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Handshake, ArrowUpRight } from "lucide-react";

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
    <section className={`py-10 ${className}`}>
      <div className="rounded-[2rem] border border-border bg-card px-5 py-6 shadow-[0_18px_60px_rgba(15,23,42,0.06)] sm:px-8 sm:py-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1 text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">
              <Handshake className="h-3.5 w-3.5 text-primary" />
              Partnerzy portalu
            </div>
            <div>
              <h3 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">{title}</h3>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Marki, instytucje i lokalni partnerzy, którzy współtworzą lifestylowy rytm Bydgoszczy.
              </p>
            </div>
          </div>
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Zaufali nam lokalnie
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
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
              className="group flex min-h-[112px] flex-col justify-between rounded-[1.5rem] border border-border bg-background p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="rounded-full bg-muted p-2 text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                  <Handshake className="h-4 w-4" />
                </div>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>

              <div className="flex min-h-[44px] items-center justify-center">
                {partner.logoUrl ? (
                  <img
                    src={partner.logoUrl}
                    alt={partner.name}
                    className="max-h-10 w-auto max-w-[140px] object-contain opacity-80 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                    onError={(e) => {
                      const el = e.target as HTMLImageElement;
                      el.style.display = "none";
                    }}
                  />
                ) : null}
              </div>

              <div className="border-t border-border pt-3">
                <p className="line-clamp-2 text-sm font-bold text-foreground">{partner.name}</p>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}