import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Mail, CheckCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const subscribe = useMutation(api.newsletter.subscribe);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const result = await subscribe({ email });
      if (result.success) {
        setSubscribed(true);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("Wystąpił błąd. Spróbuj ponownie.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl overflow-hidden border border-border shadow-sm"
    >
      <div className="bg-gradient-to-br from-primary to-primary/80 p-5 text-white">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm">Newsletter</h3>
            <p className="text-[10px] text-white/70">Bądź na bieżąco</p>
          </div>
        </div>
        <p className="text-xs text-white/80 mb-4">
          Najważniejsze wydarzenia i aktualności z Bydgoszczy prosto na Twój email.
        </p>

        {subscribed ? (
          <div className="flex items-center gap-2 bg-white/20 rounded-xl p-3">
            <CheckCircle className="w-5 h-5 text-green-300" />
            <span className="text-sm font-medium">Dziękujemy za subskrypcję!</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-2">
            <input
              type="email"
              placeholder="Twój adres email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 bg-white/20 border border-white/30 rounded-xl text-sm text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-white/40"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-white text-primary font-bold text-sm rounded-xl hover:bg-white/90 transition-colors flex items-center justify-center gap-2"
            >
              {loading ? "Zapisuję..." : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Zapisz się bezpłatnie
                </>
              )}
            </button>
          </form>
        )}
      </div>
      <div className="bg-card px-5 py-3 flex items-center gap-2 text-xs text-muted-foreground">
        <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
        <span>Bez spamu. Możesz wypisać się w każdej chwili.</span>
      </div>
    </motion.div>
  );
}