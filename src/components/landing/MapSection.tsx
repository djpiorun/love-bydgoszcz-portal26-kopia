import { motion } from "framer-motion";
import { Map as MapIcon } from "lucide-react";

export default function MapSection() {
  return (
    <section className="py-12 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 mb-6"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
            <MapIcon className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-xl font-black">Mapa Wydarzeń</h2>
            <p className="text-xs text-muted-foreground">Odkryj co dzieje się w Twojej okolicy</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="w-full h-[350px] rounded-2xl overflow-hidden border border-border shadow-xl relative"
        >
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d76684.18181115386!2d17.92751145!3d53.1234804!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47031386764ee6f3%3A0x49b6711617220f8c!2sBydgoszcz!5e0!3m2!1spl!2spl!4v1710000000000!5m2!1spl!2spl"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={false}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0"
          />
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
            <div className="bg-background/95 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-border text-xs font-semibold flex items-center gap-2">
              <MapIcon className="w-3.5 h-3.5 text-primary" />
              Przeglądaj interaktywną mapę Bydgoszczy
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
