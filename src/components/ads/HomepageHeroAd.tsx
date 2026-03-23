import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

export default function HomepageHeroAd() {
  const ads = useQuery(api.ads.getAdsByPlacement, { placementSystemName: "home_top_banner" });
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
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative z-20 overflow-hidden px-4 pt-24 pb-0 sm:px-6 lg:px-8"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-full bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.14),transparent_42%),radial-gradient(circle_at_82%_18%,rgba(251,191,36,0.14),transparent_30%),linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.74)_62%,rgba(255,255,255,0))]" />
      <div className="pointer-events-none absolute left-[7%] top-16 h-24 w-24 rounded-full bg-sky-200/25 blur-3xl" />
      <div className="pointer-events-none absolute right-[10%] top-14 h-20 w-20 rounded-full bg-amber-200/25 blur-3xl" />
      <div className="mx-auto flex max-w-7xl items-center gap-3 rounded-[28px] border border-slate-200/80 bg-white/95 px-3 py-2 shadow-[0_14px_40px_rgba(15,23,42,0.08)] backdrop-blur sm:px-4">
        <div className="rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.22em] text-slate-500 shrink-0">
          Reklama
        </div>
        <div
          className="flex min-w-0 flex-1 cursor-pointer items-center justify-center overflow-hidden rounded-2xl bg-slate-50/80 px-2 py-1"
          onClick={() => {
            trackClick({ creativeId: ad._id });
            if (ad.targetUrl) window.open(ad.targetUrl, "_blank", "noopener,noreferrer");
          }}
        >
          {imgUrl ? (
            <img
              src={imgUrl}
              alt={ad.name}
              className="h-10 w-full object-contain sm:h-12"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          ) : (
            <div className="truncate text-sm font-semibold text-slate-700 transition-colors hover:text-primary">{ad.name}</div>
          )}
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 transition-colors hover:bg-slate-300"
        >
          <X className="w-3 h-3 text-slate-500" />
        </button>
      </div>
    </motion.section>
  );
}
