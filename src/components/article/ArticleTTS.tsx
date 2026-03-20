import { useEffect, useMemo, useRef, useState } from "react";
import { AudioLines, Pause, Play, Square, Volume2, Headphones, User } from "lucide-react";

function stripHtml(html?: string) {
  if (!html) return "";
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/\s+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function buildInterviewText(article: any) {
  const blocks = Array.isArray(article?.interview?.blocks) ? article.interview.blocks : [];
  return blocks
    .map((block: any) => {
      const speaker = block?.speakerName || block?.speaker || "";
      const question = stripHtml(block?.question);
      const answer = stripHtml(block?.answer);
      return [speaker && `Prowadzący lub gość: ${speaker}.`, question, answer].filter(Boolean).join(" ");
    })
    .filter(Boolean)
    .join("\n\n");
}

function buildArticleSpeechText(article: any) {
  const bydgoszczanie = article?.bydgoszczanie ?? {};
  const parts = [
    article?.title,
    article?.lead,
    stripHtml(bydgoszczanie?.aboutHero),
    stripHtml(article?.content),
    stripHtml(bydgoszczanie?.storyDescription),
    buildInterviewText(article),
  ];

  return parts
    .filter(Boolean)
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function splitIntoChunks(text: string, size = 1100) {
  const words = text.split(/\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > size) {
      if (current) chunks.push(current);
      current = word;
    } else {
      current = next;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

export default function ArticleTTS({ article }: { article: any }) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [status, setStatus] = useState("Lektor PL gotowy");
  const [rate, setRate] = useState(1);
  const queueRef = useRef<string[]>([]);
  const currentVoiceRef = useRef<SpeechSynthesisVoice | null>(null);

  const speechText = useMemo(() => buildArticleSpeechText(article), [article]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setIsSupported(false);
      setStatus("Twoja przeglądarka nie obsługuje TTS");
      return;
    }

    setIsSupported(true);
    const synth = window.speechSynthesis;

    const loadVoices = () => {
      const available = synth.getVoices();
      setVoices(available);
      const preferred =
        available.find((voice) => voice.lang?.toLowerCase().startsWith("pl")) ||
        available.find((voice) => voice.lang?.toLowerCase().includes("pl-pl")) ||
        available[0];
      if (preferred) {
        currentVoiceRef.current = preferred;
        setSelectedVoice(preferred.name);
      }
    };

    loadVoices();
    synth.onvoiceschanged = loadVoices;

    return () => {
      synth.cancel();
      synth.onvoiceschanged = null;
    };
  }, []);

  useEffect(() => {
    const voice = voices.find((item) => item.name === selectedVoice);
    if (voice) currentVoiceRef.current = voice;
  }, [selectedVoice, voices]);

  const stop = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    queueRef.current = [];
    setIsPlaying(false);
    setIsPaused(false);
    setStatus("Odsłuch zatrzymany");
  };

  const speakQueue = (chunks: string[]) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (chunks.length === 0) {
      setIsPlaying(false);
      setIsPaused(false);
      setStatus("Odsłuch zakończony");
      return;
    }

    const synth = window.speechSynthesis;
    const [current, ...rest] = chunks;
    queueRef.current = rest;

    const utterance = new SpeechSynthesisUtterance(current);
    utterance.lang = currentVoiceRef.current?.lang || "pl-PL";
    utterance.voice = currentVoiceRef.current || null;
    utterance.rate = rate;
    utterance.pitch = 1;

    utterance.onend = () => {
      if (queueRef.current.length > 0) {
        speakQueue(queueRef.current);
      } else {
        setIsPlaying(false);
        setIsPaused(false);
        setStatus("Odsłuch zakończony");
      }
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setStatus("Nie udało się odtworzyć lektora");
    };

    synth.speak(utterance);
  };

  const start = () => {
    if (!speechText) {
      setStatus("Brak treści do odczytania");
      return;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const chunks = splitIntoChunks(speechText);
    setIsPlaying(true);
    setIsPaused(false);
    setStatus("Czytam artykuł");
    speakQueue(chunks);
  };

  const togglePause = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (!isPlaying) {
      start();
      return;
    }
    if (isPaused) {
      synth.resume();
      setIsPaused(false);
      setStatus("Wznowiono odsłuch");
    } else {
      synth.pause();
      setIsPaused(true);
      setStatus("Odsłuch wstrzymany");
    }
  };

  const [showSettings, setShowSettings] = useState(false);

  if (!isSupported) return null;

  // Filtruj tylko polskie głosy i posortuj: najpierw Google, potem Microsoft, reszta na końcu
  const polishVoices = voices
    .filter((v) => v.lang?.toLowerCase().startsWith("pl"))
    .sort((a, b) => {
      const aScore = a.name.includes("Google") ? 2 : a.name.includes("Microsoft") ? 1 : 0;
      const bScore = b.name.includes("Google") ? 2 : b.name.includes("Microsoft") ? 1 : 0;
      return bScore - aScore;
    });

  const hasPolishVoice = polishVoices.length > 0;

  // Funkcja do ekstrakcji imienia lektora
  const getVoiceLabel = (voice: SpeechSynthesisVoice) => {
    const name = voice.name;
    // Google Chrome - np. "Google polski"
    if (name.includes("Google")) {
      return "Zofia (Google Natural)";
    }
    // Microsoft - np. "Microsoft Zofia Online"
    if (name.includes("Microsoft") || name.includes("Zofia")) {
      return "Zofia (Microsoft)";
    }
    if (name.includes("Paulina")) {
      return "Paulina";
    }
    // Inne - użyj oryginalnej nazwy
    return name.replace(/\(.*?\)/g, "").trim();
  };

  return (
    <div className="group relative my-8 overflow-hidden rounded-lg border border-border/40 bg-gradient-to-br from-muted/30 via-background to-muted/20 shadow-sm transition-all duration-300 hover:shadow-md">
      {/* Subtle backdrop pattern */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.05),transparent_50%)]" />

      <div className="relative mx-auto max-w-3xl px-5 py-4 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Badge + Title */}
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-primary/5 shadow-sm transition-all duration-300 group-hover:from-primary/30 group-hover:to-primary/10">
              <Headphones className="h-4.5 w-4.5 text-primary" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-[13px] font-semibold tracking-tight text-foreground sm:text-sm">
                  Audio Edition
                </h3>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-primary">
                  PL
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-muted-foreground/90 truncate">{status}</p>
            </div>
          </div>

          {/* Right: Playback Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {!isPlaying ? (
              <button
                type="button"
                onClick={start}
                disabled={!speechText}
                className="group/btn inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-primary-foreground shadow-sm transition-all duration-200 hover:bg-primary/90 hover:shadow disabled:opacity-50 disabled:cursor-not-allowed"
                title="Odtwórz artykuł"
              >
                <Play className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:scale-110" />
                <span className="hidden sm:inline">Odtwórz</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 backdrop-blur-sm px-3.5 py-2 text-xs font-medium text-foreground transition-all duration-200 hover:bg-muted/80"
                  title={isPaused ? "Wznów" : "Pauza"}
                >
                  {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{isPaused ? "Wznów" : "Pauza"}</span>
                </button>
                <button
                  type="button"
                  onClick={stop}
                  className="inline-flex items-center justify-center rounded-full border border-border bg-background/80 backdrop-blur-sm p-2 text-muted-foreground transition-all duration-200 hover:bg-muted/80 hover:text-foreground"
                  title="Zatrzymaj"
                >
                  <Square className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className={`inline-flex items-center justify-center rounded-full border p-2 transition-all duration-200 ${
                showSettings
                  ? "border-primary/50 bg-primary/10 text-primary shadow-sm"
                  : "border-border bg-background/80 backdrop-blur-sm text-muted-foreground hover:bg-muted/80 hover:text-foreground"
              }`}
              title="Ustawienia"
            >
              <AudioLines className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="mt-4 space-y-4 border-t border-border/40 pt-4 animate-in fade-in slide-in-from-top-1 duration-300">
            {hasPolishVoice && polishVoices.length > 0 && (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <User className="h-3.5 w-3.5" />
                  Lektor
                </label>
                <div className="relative">
                  <select
                    value={selectedVoice}
                    onChange={(event) => setSelectedVoice(event.target.value)}
                    className="w-full appearance-none rounded-lg border border-border/60 bg-background/50 pl-3 pr-9 py-2 text-xs font-medium text-foreground outline-none backdrop-blur-sm transition-all duration-200 focus:border-primary/60 focus:bg-background focus:ring-2 focus:ring-primary/10 sm:w-[240px]"
                  >
                    {polishVoices.length > 0 ? (
                      polishVoices.map((voice) => (
                        <option key={`${voice.name}-${voice.lang}`} value={voice.name}>
                          {getVoiceLabel(voice)}
                        </option>
                      ))
                    ) : (
                      <option value="">Domyślny głos</option>
                    )}
                  </select>
                  <Volume2 className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/50" />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <label className="text-xs font-medium text-muted-foreground">
                Szybkość
              </label>
              <div className="flex items-center gap-3">
                <div className="relative flex-1 sm:w-40">
                  <input
                    type="range"
                    min="0.7"
                    max="1.8"
                    step="0.1"
                    value={rate}
                    onChange={(event) => setRate(Number(event.target.value))}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary transition-all duration-200 hover:accent-primary/80"
                    style={{
                      background: `linear-gradient(to right, hsl(var(--primary)) 0%, hsl(var(--primary)) ${((rate - 0.7) / (1.8 - 0.7)) * 100}%, hsl(var(--muted)) ${((rate - 0.7) / (1.8 - 0.7)) * 100}%, hsl(var(--muted)) 100%)`
                    }}
                  />
                </div>
                <span className="flex min-w-[52px] items-center justify-center rounded-lg bg-muted/50 px-2.5 py-1.5 text-xs font-semibold tabular-nums text-foreground backdrop-blur-sm">
                  {rate.toFixed(1)}×
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg bg-primary/5 px-3 py-2.5 backdrop-blur-sm">
              <Volume2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70" />
              <p className="text-[11px] leading-relaxed text-muted-foreground/90">
                Lektor generowany lokalnie w przeglądarce. Bez kosztów API, bez limitu wykorzystania, ochrona prywatności.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
