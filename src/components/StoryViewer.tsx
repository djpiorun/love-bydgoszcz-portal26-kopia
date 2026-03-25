import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface StoryItem {
  type: "image" | "video" | "facebook_reel";
  url: string;
  duration?: number;
  text?: string;
  link?: string;
}

interface Story {
  _id: string;
  title: string;
  author: string;
  coverImage: string;
  items: StoryItem[];
}

interface StoryViewerProps {
  stories: Story[];
  initialStoryIndex: number;
  onClose: () => void;
}

declare global {
  interface Window {
    FB?: any;
    fbAsyncInit?: () => void;
  }
}

let facebookSdkPromise: Promise<any> | null = null;

function loadFacebookSdk() {
  if (typeof window === "undefined") {
    return Promise.resolve(null);
  }

  if (window.FB) {
    return Promise.resolve(window.FB);
  }

  if (facebookSdkPromise) {
    return facebookSdkPromise;
  }

  facebookSdkPromise = new Promise((resolve) => {
    window.fbAsyncInit = () => {
      window.FB.init({
        appId: "100",
        xfbml: true,
        version: "v23.0",
      });
      resolve(window.FB);
    };

    const existing = document.getElementById("facebook-jssdk");
    if (existing) {
      return;
    }

    const script = document.createElement("script");
    script.id = "facebook-jssdk";
    script.async = true;
    script.defer = true;
    script.crossOrigin = "anonymous";
    script.src = "https://connect.facebook.net/pl_PL/sdk.js";
    document.body.appendChild(script);
  });

  return facebookSdkPromise;
}

export default function StoryViewer({ stories, initialStoryIndex, onClose }: StoryViewerProps) {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(initialStoryIndex);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [facebookMetrics, setFacebookMetrics] = useState({ duration: 0, position: 0, ready: false, failed: false });
  const facebookEmbedRef = useRef<HTMLDivElement | null>(null);
  const facebookPollRef = useRef<number | null>(null);

  const currentStory = stories[currentStoryIndex];
  const currentItem = currentStory?.items[currentItemIndex];

  const getFacebookSourceUrl = (rawValue: string) => {
    const trimmed = rawValue.trim();
    if (!trimmed) return null;

    const iframeSrcMatch = trimmed.match(/src=["']([^"']+)["']/i);
    const candidate = iframeSrcMatch?.[1]?.trim() || trimmed;

    if (!candidate) return null;

    if (candidate.includes("facebook.com/plugins/video.php")) {
      try {
        const parsed = new URL(candidate);
        const href = parsed.searchParams.get("href");
        return href ? decodeURIComponent(href) : candidate;
      } catch {
        return candidate;
      }
    }

    if (
      candidate.includes("facebook.com/reel/") ||
      candidate.includes("facebook.com/share/r/") ||
      candidate.includes("facebook.com/watch/") ||
      candidate.includes("facebook.com/")
    ) {
      return candidate;
    }

    return null;
  };

  const goToNextItem = useCallback(() => {
    if (currentItemIndex < currentStory.items.length - 1) {
      setCurrentItemIndex(prev => prev + 1);
      setProgress(0);
    } else if (currentStoryIndex < stories.length - 1) {
      setCurrentStoryIndex(prev => prev + 1);
      setCurrentItemIndex(0);
      setProgress(0);
    } else {
      onClose();
    }
  }, [currentItemIndex, currentStoryIndex, currentStory, stories.length, onClose]);

  const goToPrevItem = useCallback(() => {
    if (currentItemIndex > 0) {
      setCurrentItemIndex(prev => prev - 1);
      setProgress(0);
    } else if (currentStoryIndex > 0) {
      setCurrentStoryIndex(prev => prev - 1);
      setCurrentItemIndex(stories[currentStoryIndex - 1].items.length - 1);
      setProgress(0);
    }
  }, [currentItemIndex, currentStoryIndex, stories]);

  useEffect(() => {
    if (isPaused || !currentItem) return;
    if (currentItem.type === "facebook_reel") return;

    const duration = (currentItem.duration || 5) * 1000;
    const interval = 50;
    const step = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev + step >= 100) {
          clearInterval(timer);
          goToNextItem();
          return 100;
        }
        return prev + step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [currentItem, currentItemIndex, currentStoryIndex, isPaused, goToNextItem, facebookMetrics.ready]);

  useEffect(() => {
    if (facebookPollRef.current) {
      window.clearInterval(facebookPollRef.current);
      facebookPollRef.current = null;
    }
    setFacebookMetrics({ duration: 0, position: 0, ready: false, failed: false });
  }, [currentStoryIndex, currentItemIndex]);

  useEffect(() => {
    if (!currentItem || currentItem.type !== "facebook_reel" || !facebookEmbedRef.current) return;

    let cancelled = false;
    const embedNode = facebookEmbedRef.current;
    const sourceUrl = getFacebookSourceUrl(currentItem.url);

    if (!sourceUrl) {
      return;
    }

    const computedWidth = Math.max(240, Math.min(embedNode.clientWidth || 0, 420));
    embedNode.innerHTML = `<div class="fb-video" data-href="${sourceUrl}" data-width="${computedWidth}" data-autoplay="true" data-allowfullscreen="true"></div>`;

    const stopPolling = () => {
      if (facebookPollRef.current) {
        window.clearInterval(facebookPollRef.current);
        facebookPollRef.current = null;
      }
    };

    const bindPlayer = (player: any) => {
      if (!player || cancelled) return;

      const syncMetrics = () => {
        try {
          const duration = Number(player.getDuration?.() || 0);
          const position = Number(player.getCurrentPosition?.() || 0);
          if (cancelled) return;
          setFacebookMetrics({
            duration,
            position,
            ready: duration > 0,
            failed: false,
          });
          if (duration > 0) {
            setProgress(Math.min((position / duration) * 100, 100));
          }
        } catch {
          // Ignore read errors from the external player.
        }
      };

      syncMetrics();

      try {
        player.subscribe?.("startedPlaying", () => {
          syncMetrics();
        });
        player.subscribe?.("finishedPlaying", () => {
          stopPolling();
          goToNextItem();
        });
        player.subscribe?.("paused", () => {
          syncMetrics();
        });
        player.subscribe?.("error", () => {
          stopPolling();
          setFacebookMetrics((prev) => ({ ...prev, failed: true }));
        });
        player.play?.();
      } catch {
        // Best effort: Facebook player API availability depends on the embed.
      }

      stopPolling();
      facebookPollRef.current = window.setInterval(syncMetrics, 250);
    };

    loadFacebookSdk().then((FB) => {
      if (!FB || cancelled) return;

      const onReady = (msg: any) => {
        if (cancelled || msg?.type !== "video") return;
        bindPlayer(msg.instance);
      };

      FB.Event.subscribe("xfbml.ready", onReady);
      FB.XFBML.parse(embedNode);
    }).catch(() => {
      if (!cancelled) {
        setFacebookMetrics((prev) => ({ ...prev, failed: true }));
      }
    });

    return () => {
      cancelled = true;
      stopPolling();
    };
  }, [currentItem, goToNextItem]);

  useEffect(() => {
    setIsMounted(true);

    const previousBodyOverflow = document.body.style.overflow;
    const previousBodyTouchAction = document.body.style.touchAction;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.body.style.touchAction = previousBodyTouchAction;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, []);

  if (!currentStory || !currentItem || !isMounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[260] flex items-center justify-center overflow-hidden overscroll-none bg-slate-950/70 backdrop-blur-2xl">
      {/* Background blur */}
      <div 
        className="absolute inset-0 scale-110 bg-cover bg-center opacity-35 blur-3xl"
        style={{ backgroundImage: `url(${currentItem.type === "facebook_reel" ? currentStory.coverImage : currentItem.url})` }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_30%),linear-gradient(180deg,rgba(2,6,23,0.22),rgba(2,6,23,0.82))]" />

      <div className="relative w-full max-w-md h-full sm:h-[90vh] sm:rounded-[2rem] overflow-hidden bg-black shadow-2xl flex flex-col">
        {/* Progress Bars */}
        <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 p-4 pt-6 bg-gradient-to-b from-black/60 to-transparent">
          {currentStory.items.map((_, idx) => (
            <div key={idx} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden backdrop-blur-sm">
              <div 
                className="h-full bg-white transition-all duration-75 ease-linear"
                style={{ 
                  width: idx === currentItemIndex ? `${progress}%` : idx < currentItemIndex ? '100%' : '0%' 
                }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute top-10 left-0 right-0 z-20 flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/50">
              <img src={currentStory.coverImage} alt={currentStory.author} className="w-full h-full object-cover" />
            </div>
            <div className="text-white drop-shadow-md">
              <p className="font-bold text-sm leading-tight">{currentStory.author}</p>
              <p className="text-xs text-white/80">{currentStory.title}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-black/20 text-white backdrop-blur-md hover:bg-black/40 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div 
          className="flex-1 relative"
          onPointerDown={() => setIsPaused(true)}
          onPointerUp={() => setIsPaused(false)}
          onPointerLeave={() => setIsPaused(false)}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentStoryIndex}-${currentItemIndex}`}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0"
            >
              {currentItem.type === 'image' ? (
                <img 
                  src={currentItem.url} 
                  alt="Story content" 
                  className="w-full h-full object-cover"
                />
              ) : currentItem.type === "facebook_reel" ? (
                <div className="flex h-full w-full items-center justify-center bg-black px-3 py-14">
                  {getFacebookSourceUrl(currentItem.url) ? (
                    <div className="flex h-full w-full items-center justify-center">
                      <div
                        ref={facebookEmbedRef}
                        className="facebook-reel-shell aspect-[9/16] h-full max-h-full w-full max-w-[26rem] overflow-hidden rounded-[1.65rem] bg-black"
                      />
                    </div>
                  ) : (
                    <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6 text-center text-white">
                      <p className="text-lg font-bold">Nie udało się osadzić tej rolki</p>
                      <p className="mt-2 text-sm text-white/70">Otwórz materiał bezpośrednio na Facebooku.</p>
                    </div>
                  )}
                  {!facebookMetrics.ready && !facebookMetrics.failed && getFacebookSourceUrl(currentItem.url) && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-24 flex justify-center">
                      <div className="rounded-full border border-white/15 bg-black/55 px-4 py-2 text-xs font-semibold text-white/80 backdrop-blur-md">
                        Ladowanie rolki z Facebooka...
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <video 
                  src={currentItem.url} 
                  autoPlay 
                  playsInline 
                  muted 
                  loop 
                  className="w-full h-full object-cover"
                />
              )}
              
              {/* Gradient Overlay for better text readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />

              {/* Text Overlay */}
              {currentItem.text && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="absolute bottom-28 left-0 right-0 px-6 text-center z-20"
                >
                  <div className="inline-block bg-black/40 backdrop-blur-md text-white px-6 py-3.5 rounded-2xl text-lg font-medium shadow-2xl border border-white/10 max-w-[90%]">
                    {currentItem.text}
                  </div>
                </motion.div>
              )}

              {/* Link / Swipe Up */}
              {(currentItem.link || currentItem.type === "facebook_reel") && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="absolute bottom-8 left-0 right-0 flex justify-center z-30"
                >
                  <a 
                    href={currentItem.link || currentItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-1 text-white group"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center group-hover:-translate-y-2 transition-transform duration-300 border border-white/30">
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m18 15-6-6-6 6"/></svg>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest drop-shadow-md">Zobacz więcej</span>
                  </a>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Areas */}
          <div className="absolute inset-y-0 left-0 w-1/3 z-10 cursor-pointer" onClick={goToPrevItem} />
          <div className="absolute inset-y-0 right-0 w-2/3 z-10 cursor-pointer" onClick={goToNextItem} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
