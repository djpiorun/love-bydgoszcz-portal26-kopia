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
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[calc(100%+2rem)]"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.14] sm:opacity-[0.1] lg:bg-[length:100%_auto]"
          style={{ backgroundImage: `url(${STORIES_BACKGROUND_IMAGE})` }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.4),rgba(255,255,255,0.86)_42%,rgba(255,255,255,0.96))] dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.42),rgba(15,23,42,0.78)_42%,rgba(15,23,42,0.94))]" />
        <div className="absolute inset-x-0 top-6 h-32 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0),rgba(255,255,255,0.72)_72%,rgba(255,255,255,0.95)_100%)] dark:bg-[radial-gradient(circle_at_center,rgba(15,23,42,0),rgba(15,23,42,0.54)_70%,rgba(15,23,42,0.9)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl -translate-y-2 px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-border/60 bg-background/68 px-4 py-4 shadow-[0_18px_60px_-34px_rgba(15,23,42,0.45)] backdrop-blur-[6px] sm:px-5 lg:px-6">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
              <Play className="ml-0.5 h-3 w-3 text-primary" />
            </div>
            <h2 className="text-lg font-bold">Relacje i Stories</h2>
          </div>

          <div className="flex -mx-1 gap-3 overflow-x-auto px-1 pb-3 pt-1 snap-x [&::-webkit-scrollbar]:hidden">
            {stories.map((story, index) => (
              <motion.div
                key={story._id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="group flex shrink-0 cursor-pointer snap-start flex-col items-center gap-1.5"
                onClick={() => setActiveStoryIndex(index)}
              >
                <div className="relative h-16 w-16 rounded-full bg-gradient-to-tr from-amber-500 via-primary to-purple-600 p-0.5 shadow-md transition-transform duration-300 group-hover:scale-105 sm:h-20 sm:w-20">
                  <div className="h-full w-full overflow-hidden rounded-full border-2 border-background bg-muted">
                    <img
                      src={story.coverImage}
                      alt={story.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div className="w-20 text-center">
                  <p className="truncate text-[10px] font-semibold text-foreground transition-colors group-hover:text-primary">
                    {story.author}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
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
