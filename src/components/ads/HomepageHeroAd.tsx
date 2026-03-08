import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

export default function HomepageHeroAd() {
  const ads = useQuery(api.ads.getAdsByPlacement, { placementSystemName: "homepage_top_banner" });
  const trackImpression = useMutation(api.ads.trackImpression);
  const trackClick = useMutation(api.ads.trackClick);
  const ref = useRef<HTMLDivElement>(null);
  const [impressed, setImpressed] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!ref.current || impressed || !ads || ads.length === 0) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !impressed) {
          setImpressed(true);
          trackImpression({ creativeId: ads[0]._id });
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [impressed, ads, trackImpression]);

  if (ads === undefined || ads.length === 0 || dismissed) return null;

  const ad = ads[0];
  const imgUrl = ad.desktopImageUrl || ad.mobileImageUrl;

  if (!imgUrl && !ad.content) return null;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full bg-slate-100 border-b border-slate-200 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
        <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Reklama</div>
        <div
          className="flex-1 flex items-center justify-center cursor-pointer"
          onClick={() => {
            trackClick({ creativeId: ad._id });
            if (ad.targetUrl) window.open(ad.targetUrl, "_blank", "noopener,noreferrer");
          }}
        >
          {imgUrl ? (
            <img
              src={imgUrl}
              alt={ad.name}
              className="max-h-16 w-auto object-contain"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          ) : (
            <div className="text-sm font-semibold text-slate-700 hover:text-primary transition-colors">{ad.name}</div>
          )}
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center hover:bg-slate-300 transition-colors shrink-0"
        >
          <X className="w-3 h-3 text-slate-500" />
        </button>
      </div>
    </motion.div>
  );
}
