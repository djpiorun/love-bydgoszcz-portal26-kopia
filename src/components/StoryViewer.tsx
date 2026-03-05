import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

interface StoryItem {
  type: "image" | "video";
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

export default function StoryViewer({ stories, initialStoryIndex, onClose }: StoryViewerProps) {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(initialStoryIndex);
  const [currentItemIndex, setCurrentItemIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentStory = stories[currentStoryIndex];
  const currentItem = currentStory?.items[currentItemIndex];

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
  }, [currentItem, currentItemIndex, currentStoryIndex, isPaused, goToNextItem]);

  if (!currentStory || !currentItem) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center">
      {/* Background blur */}
      <div 
        className="absolute inset-0 opacity-30 blur-3xl scale-110 bg-cover bg-center"
        style={{ backgroundImage: `url(${currentItem.url})` }}
      />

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
              
              {/* Text Overlay */}
              {currentItem.text && (
                <div className="absolute bottom-20 left-0 right-0 p-6 text-center z-20">
                  <div className="inline-block bg-black/50 backdrop-blur-md text-white px-6 py-3 rounded-2xl text-lg font-medium shadow-xl">
                    {currentItem.text}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Areas */}
          <div className="absolute inset-y-0 left-0 w-1/3 z-10 cursor-pointer" onClick={goToPrevItem} />
          <div className="absolute inset-y-0 right-0 w-2/3 z-10 cursor-pointer" onClick={goToNextItem} />
        </div>
      </div>
    </div>
  );
}
