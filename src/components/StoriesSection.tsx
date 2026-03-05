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
    <section className="py-8 bg-background border-b border-border overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Play className="w-4 h-4 text-primary ml-0.5" />
          </div>
          <h2 className="text-xl font-bold">Relacje i Stories</h2>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4 pt-2 px-2 -mx-2 [&::-webkit-scrollbar]:hidden snap-x">
          {stories.map((story, index) => (
            <motion.div
              key={story._id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              className="flex flex-col items-center gap-2 cursor-pointer group snap-start shrink-0"
              onClick={() => setActiveStoryIndex(index)}
            >
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 bg-gradient-to-tr from-amber-500 via-primary to-purple-600 group-hover:scale-105 transition-transform duration-300 shadow-lg">
                <div className="w-full h-full rounded-full border-2 border-background overflow-hidden bg-muted">
                  <img 
                    src={story.coverImage} 
                    alt={story.title} 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="text-center w-24">
                <p className="text-xs font-semibold truncate text-foreground group-hover:text-primary transition-colors">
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
