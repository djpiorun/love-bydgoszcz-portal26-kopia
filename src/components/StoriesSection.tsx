import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import StoryViewer from "./StoryViewer";
import { Play } from "lucide-react";

export default function StoriesSection() {
  const stories = useQuery(api.stories.getActive);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);

  if (!stories || stories.length === 0) return null;

  return (
    <section className="relative overflow-hidden border-b border-border bg-transparent py-6">
      <div className="pointer-events-none absolute inset-x-0 -top-16 h-[220px] bg-[radial-gradient(circle_at_18%_20%,rgba(14,165,233,0.10),transparent_26%),radial-gradient(circle_at_82%_14%,rgba(251,191,36,0.10),transparent_22%),linear-gradient(180deg,rgba(255,255,255,0.08),rgba(248,250,252,0.72)_48%,rgba(248,250,252,0.96))]" />
      <div className="pointer-events-none absolute left-[10%] top-4 h-20 w-20 rounded-full bg-sky-200/20 blur-3xl" />
      <div className="pointer-events-none absolute right-[12%] top-8 h-16 w-16 rounded-full bg-amber-200/20 blur-3xl" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
            <Play className="w-3 h-3 text-primary ml-0.5" />
          </div>
          <h2 className="text-lg font-bold">Relacje i Stories</h2>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-3 pt-1 px-1 -mx-1 [&::-webkit-scrollbar]:hidden snap-x">
          {stories.map((story, index) => (
            <motion.div
              key={story._id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="flex flex-col items-center gap-1.5 cursor-pointer group snap-start shrink-0"
              onClick={() => setActiveStoryIndex(index)}
            >
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full p-0.5 bg-gradient-to-tr from-amber-500 via-primary to-purple-600 group-hover:scale-105 transition-transform duration-300 shadow-md">
                <div className="w-full h-full rounded-full border-2 border-background overflow-hidden bg-muted">
                  <img 
                    src={story.coverImage} 
                    alt={story.title} 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="text-center w-20">
                <p className="text-[10px] font-semibold truncate text-foreground group-hover:text-primary transition-colors">
                  {story.author}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {activeStoryIndex !== null && (
        <StoryViewer 
          stories={stories} 
          initialStoryIndex={activeStoryIndex} 
          onClose={() => setActiveStoryIndex(null)} 
        />
      )}
    </section>
  );
}
