import { motion } from "framer-motion";
import { Instagram, Facebook, Youtube, ExternalLink, Heart, MessageCircle } from "lucide-react";

const instagramPosts = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=200&q=80",
    likes: 234,
    comments: 18,
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=200&q=80",
    likes: 189,
    comments: 12,
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=200&q=80",
    likes: 312,
    comments: 24,
  },
  {
    id: 4,
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=200&q=80",
    likes: 156,
    comments: 9,
  },
];

export default function SocialWidget() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-sm">Obserwuj nas</h3>
        </div>
        <div className="flex flex-col gap-3">
          <motion.a
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            href="https://facebook.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-xl bg-blue-50 hover:bg-blue-100 transition-colors group border border-blue-100"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-600/20">
                <Facebook className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">Facebook</p>
                <p className="text-xs text-muted-foreground">45 500 polubień</p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center shadow-sm group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <ExternalLink className="w-4 h-4" />
            </div>
          </motion.a>

          <motion.a
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-br from-pink-50 to-purple-50 hover:from-pink-100 hover:to-purple-100 transition-colors group border border-pink-100"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-md shadow-pink-500/20">
                <Instagram className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">Instagram</p>
                <p className="text-xs text-muted-foreground">7 540 obserwujących</p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center shadow-sm group-hover:bg-pink-500 group-hover:text-white transition-colors">
              <ExternalLink className="w-4 h-4" />
            </div>
          </motion.a>

          <motion.a
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            href="https://youtube.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between p-3 rounded-xl bg-red-50 hover:bg-red-100 transition-colors group border border-red-100"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center flex-shrink-0 shadow-md shadow-red-600/20">
                <Youtube className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">YouTube</p>
                <p className="text-xs text-muted-foreground">Subskrybuj kanał</p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-background flex items-center justify-center shadow-sm group-hover:bg-red-600 group-hover:text-white transition-colors">
              <ExternalLink className="w-4 h-4" />
            </div>
          </motion.a>
        </div>
      </div>

      {/* Instagram grid */}
      <div className="p-4">
        <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Ostatnie zdjęcia</p>
        <div className="grid grid-cols-2 gap-1.5">
          {instagramPosts.map((post) => (
            <div key={post.id} className="relative group rounded-lg overflow-hidden aspect-square">
              <img
                src={post.image}
                alt=""
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                <span className="text-white text-[10px] flex items-center gap-0.5">
                  <Heart className="w-3 h-3 fill-white" /> {post.likes}
                </span>
                <span className="text-white text-[10px] flex items-center gap-0.5">
                  <MessageCircle className="w-3 h-3 fill-white" /> {post.comments}
                </span>
              </div>
            </div>
          ))}
        </div>
        <a
          href="https://instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <ExternalLink className="w-3 h-3" />
          Zobacz więcej na Instagramie
        </a>
      </div>
    </motion.div>
  );
}