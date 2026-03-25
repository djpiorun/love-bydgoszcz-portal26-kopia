import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import StoryViewer from "./StoryViewer";
import { Play } from "lucide-react";

const STORIES_BACKGROUND_IMAGE =
  "https://harmless-tapir-303.convex.cloud/api/storage/7b5861c9-4ee3-4039-a2ae-5e1e050a4f27";

export default function StoriesSection() {
  const stories = useQuery(api.stories.getActive);
  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);

  if (!stories || stories.length === 0) return null;

  return (
    <section className="relative z-10 -mt-20 overflow-visible border-b border-border bg-transparent pb-6 pt-10">
      <div
        className="pointer-events-none absolute inset-x-0 -top-[14rem] bottom-0 z-0 sm:-top-[16rem] lg:-top-[20rem]"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.14] sm:opacity-[0.12]"
          style={{ backgroundImage: `url(${STORIES_BACKGROUND_IMAGE})` }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.9),rgba(255,255,255,0.28)_26%,rgba(255,255,255,0.58)_56%,rgba(255,255,255,0.78))] dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.88),rgba(15,23,42,0.24)_26%,rgba(15,23,42,0.52)_56%,rgba(15,23,42,0.7))]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl -translate-y-2 px-4 sm:px-6 lg:px-8">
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
