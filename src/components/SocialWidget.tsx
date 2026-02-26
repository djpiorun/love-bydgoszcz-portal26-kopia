import { motion } from "framer-motion";
import { Instagram, Facebook } from "lucide-react";

export default function SocialWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="bg-card rounded-2xl p-5 border border-border shadow-sm"
    >
      <h3 className="font-bold text-base mb-4">Obserwuj nas</h3>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-gradient-to-br from-pink-50 to-purple-50 hover:from-pink-100 hover:to-purple-100 transition-colors group text-center"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
            <Instagram className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold text-foreground">Instagram</p>
            <p className="text-[10px] text-muted-foreground">@lovebydgoszcz</p>
          </div>
        </a>
        <a
          href="https://facebook.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors group text-center"
        >
          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
            <Facebook className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs font-bold text-foreground">Facebook</p>
            <p className="text-[10px] text-muted-foreground">Love Bydgoszcz</p>
          </div>
        </a>
      </div>
      
      {/* Mock Feed */}
      <div className="space-y-3">
        <div className="flex gap-3 items-start p-3 rounded-xl bg-muted/50">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex-shrink-0 flex items-center justify-center">
            <Instagram className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xs text-foreground line-clamp-2">
              <span className="font-semibold">@lovebydgoszcz</span> Piękny zachód słońca nad Brdą! 🌅 #bydgoszcz #brda #sunset
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">2 godziny temu</p>
          </div>
        </div>
        <div className="flex gap-3 items-start p-3 rounded-xl bg-muted/50">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex-shrink-0 flex items-center justify-center">
            <Facebook className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xs text-foreground line-clamp-2">
              <span className="font-semibold">Love Bydgoszcz</span> Zapraszamy na weekendowy festiwal smaków na Wyspie Młyńskiej! 🍔🌮
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">5 godzin temu</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
