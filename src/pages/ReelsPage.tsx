import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowLeft, ArrowDown, X } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import Comments from "@/components/Comments";
import ReelItem from "@/components/ReelItem";

const categories = [
  { key: "miasto", label: "Miasto" },
  { key: "rozrywka", label: "Rozrywka" },
  { key: "kultura", label: "Kultura" },
  { key: "biznes", label: "Biznes" },
  { key: "gastronomia", label: "Gastronomia" },
] as const;

const categoryLabels = Object.fromEntries(categories.map((category) => [category.key, category.label])) as Record<string, string>;

export default function ReelsPage() {
  const { category } = useParams<{ category?: string }>();
  const activeCategory = categories.some((item) => item.key === category) ? category : categories[0].key;
  const articles = useQuery(api.articles.getReels, {
    limit: 20,
    category: activeCategory as any,
  });
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [expandedText, setExpandedText] = useState<Record<string, boolean>>({});
  const [showComments, setShowComments] = useState<string | null>(null);
  const updateLikeMutation = useMutation(api.articles.updateLike);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const currentCategoryIndex = useMemo(
    () => Math.max(0, categories.findIndex((item) => item.key === activeCategory)),
    [activeCategory],
  );

  useEffect(() => {
    setActiveIndex(0);
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [activeCategory]);

  useEffect(() => {
    const savedLikes = localStorage.getItem("reels_liked_articles");
    if (!savedLikes) return;
    try {
      setLiked(JSON.parse(savedLikes));
    } catch {
      localStorage.removeItem("reels_liked_articles");
    }
  }, []);

  useEffect(() => {
    const activeTab = tabsRef.current?.querySelector<HTMLButtonElement>(`[data-category='${activeCategory}']`);
    activeTab?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [activeCategory]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const index = Math.round(container.scrollTop / container.clientHeight);
      if (index !== activeIndex && index >= 0 && index < (articles?.length || 0)) {
        setActiveIndex(index);
      }
    };
    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [activeIndex, articles]);

  const goToCategory = (nextIndex: number) => {
    const next = categories[nextIndex];
    if (!next) return;
    navigate(next.key === categories[0].key ? "/rolka" : `/rolka/${next.key}`);
  };

  const toggleLike = async (id: string) => {
    const isCurrentlyLiked = liked[id];
    const newLikedState = !isCurrentlyLiked;
    const nextLiked = { ...liked, [id]: newLikedState };
    setLiked(nextLiked);
    localStorage.setItem("reels_liked_articles", JSON.stringify(nextLiked));
    try {
      await updateLikeMutation({ id: id as any, isLiked: newLikedState });
    } catch {
      const restored = { ...liked, [id]: isCurrentlyLiked };
      setLiked(restored);
      localStorage.setItem("reels_liked_articles", JSON.stringify(restored));
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedText((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current) return;
    const deltaX = e.changedTouches[0].clientX - touchStartRef.current.x;
    const deltaY = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(deltaX) < 46 || Math.abs(deltaX) < Math.abs(deltaY)) return;

    if (deltaX < 0 && currentCategoryIndex < categories.length - 1) {
      goToCategory(currentCategoryIndex + 1);
    }
    if (deltaX > 0 && currentCategoryIndex > 0) {
      goToCategory(currentCategoryIndex - 1);
    }
  };

  if (articles === undefined) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-background" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,hsl(var(--primary)/0.14),transparent_30%),linear-gradient(180deg,hsl(var(--background)),color-mix(in_oklab,hsl(var(--muted))_35%,hsl(var(--background))))]" />

      <div className="absolute inset-x-0 top-0 z-40 px-4 pt-[calc(env(safe-area-inset-top,0px)+0.7rem)]">
        <div className="mobile-app-card rounded-[1.7rem] px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border/40 bg-background/70 text-foreground active:scale-95"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <img
              src="/logo-love-bydgoszcz.png"
              alt="Love Bydgoszcz"
              className="mobile-logo-boost h-9 w-auto object-contain"
            />

            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border/40 bg-background/60 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
              {currentCategoryIndex + 1}/{categories.length}
            </div>
          </div>

          <div ref={tabsRef} className="mt-3 flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {categories.map((item) => {
              const isActive = item.key === activeCategory;
              return (
                <button
                  key={item.key}
                  data-category={item.key}
                  type="button"
                  onClick={() => goToCategory(categories.findIndex((entry) => entry.key === item.key))}
                  className={`shrink-0 rounded-full px-4 py-2 text-[11px] font-black transition-all ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-[0_12px_30px_-18px_hsl(var(--primary)/0.8)]"
                      : "border border-border/40 bg-background/60 text-foreground/65"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="absolute right-4 top-[calc(env(safe-area-inset-top,0px)+6.7rem)] z-30 rounded-full border border-border/40 bg-background/55 px-3 py-1.5 text-[10px] font-bold text-foreground/70 backdrop-blur-md">
        Przesuń w bok, aby zmienić kategorię
      </div>

      <div
        ref={containerRef}
        className="absolute inset-0 overflow-y-scroll snap-y snap-mandatory scrollbar-hide"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <div className="h-[calc(7.8rem+env(safe-area-inset-top,0px))] shrink-0" />
        {articles.map((article, index) => (
          <div key={article._id} className="h-[calc(100dvh-7.8rem-env(safe-area-inset-top,0px))] w-full snap-start">
            <ReelItem
              article={article}
              index={index}
              activeIndex={activeIndex}
              isLiked={!!liked[article._id]}
              expandedText={!!expandedText[article._id]}
              onToggleLike={toggleLike}
              onToggleExpand={toggleExpand}
              onShowComments={setShowComments}
            />
          </div>
        ))}

        {articles.length === 0 && (
          <div className="flex h-[calc(100dvh-7.8rem-env(safe-area-inset-top,0px))] items-center justify-center px-6 text-center">
            <div className="mobile-app-card max-w-sm rounded-[2rem] p-6">
              <p className="text-sm font-black text-foreground">Brak rolek w tej kategorii</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Przesuń w lewo lub w prawo, aby przejść do innej kategorii.</p>
            </div>
          </div>
        )}
      </div>

      <div className="pointer-events-none absolute bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] left-1/2 z-20 -translate-x-1/2 rounded-full border border-border/30 bg-background/55 px-3 py-1.5 text-[10px] font-bold text-foreground/65 backdrop-blur-md">
        <span className="inline-flex items-center gap-1">
          <ArrowDown className="h-3 w-3" />
          Przewiń w dół po kolejne rolki
        </span>
      </div>

      <AnimatePresence>
        {showComments && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowComments(null)}
              className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="absolute bottom-0 left-0 right-0 z-50 flex h-[75%] flex-col overflow-hidden rounded-t-[2rem] bg-background shadow-[0_-24px_60px_rgba(0,0,0,0.28)]"
            >
              <div className="flex items-center justify-between border-b border-border/50 px-5 py-4">
                <h3 className="text-base font-black text-foreground">Komentarze</h3>
                <button
                  type="button"
                  onClick={() => setShowComments(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground active:scale-95"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-hidden bg-background">
                <Comments targetId={showComments} targetType="reel" />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}