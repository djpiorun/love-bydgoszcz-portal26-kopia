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
      <div className="space-y-3">
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-pink-50 to-purple-50 hover:from-pink-100 hover:to-purple-100 transition-colors group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
            <Instagram className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold group-hover:text-primary transition-colors">Instagram</p>
            <p className="text-xs text-muted-foreground">@lovebydgoszcz</p>
          </div>
        </a>
        <a
          href="https://facebook.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors group"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
            <Facebook className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold group-hover:text-primary transition-colors">Facebook</p>
            <p className="text-xs text-muted-foreground">Love Bydgoszcz</p>
          </div>
        </a>
      </div>
    </motion.div>
  );
}
