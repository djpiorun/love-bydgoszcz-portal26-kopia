import { useEffect, useMemo, useRef, useState } from "react";
import { AudioLines, Pause, Play, Square, Volume2 } from "lucide-react";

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

  const polishVoices = voices.filter((v) => v.lang?.toLowerCase().startsWith("pl"));
  const hasPolishVoice = polishVoices.length > 0;

  return (
    <div className="mb-6 border-y border-border/50 bg-muted/20 transition-colors duration-200">
      <div className="mx-auto max-w-3xl px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Icon + Title + Status */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 transition-colors duration-200">
              <Volume2 className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-foreground">Posłuchaj artykułu</h3>
              <p className="text-xs text-muted-foreground truncate">{status}</p>
            </div>
          </div>

          {/* Right: Compact Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            {!isPlaying ? (
              <button
                type="button"
                onClick={start}
                disabled={!speechText}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-all duration-200 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Odtwórz artykuł"
              >
                <Play className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Odtwórz</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={togglePause}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-all duration-200 hover:bg-muted"
                  title={isPaused ? "Wznów" : "Pauza"}
                >
                  {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{isPaused ? "Wznów" : "Pauza"}</span>
                </button>
                <button
                  type="button"
                  onClick={stop}
                  className="inline-flex items-center justify-center rounded-md border border-border bg-background p-1.5 text-muted-foreground transition-all duration-200 hover:bg-muted hover:text-foreground"
                  title="Zatrzymaj"
                >
                  <Square className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowSettings(!showSettings)}
              className={`inline-flex items-center justify-center rounded-md border border-border p-1.5 transition-all duration-200 ${
                showSettings
                  ? "bg-primary/10 text-primary"
                  : "bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
              title="Ustawienia lektora"
            >
              <AudioLines className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Settings Panel - Collapsible */}
        {showSettings && (
          <div className="mt-3 space-y-3 border-t border-border/50 pt-3 animate-in fade-in slide-in-from-top-2 duration-200">
            {hasPolishVoice && polishVoices.length > 1 && (
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                <label className="text-xs font-medium text-muted-foreground">
                  Głos lektora
                </label>
                <select
                  value={selectedVoice}
                  onChange={(event) => setSelectedVoice(event.target.value)}
                  className="max-w-[280px] rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none transition-colors duration-200 focus:border-primary focus:ring-1 focus:ring-primary/20"
                >
                  {polishVoices.map((voice) => (
                    <option key={`${voice.name}-${voice.lang}`} value={voice.name}>
                      {voice.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
              <label className="text-xs font-medium text-muted-foreground">
                Tempo odczytu
              </label>
              <div className="flex items-center gap-2.5">
                <input
                  type="range"
                  min="0.75"
                  max="1.5"
                  step="0.05"
                  value={rate}
                  onChange={(event) => setRate(Number(event.target.value))}
                  className="h-1.5 w-32 cursor-pointer accent-primary"
                />
                <span className="min-w-[45px] rounded-md bg-muted px-2 py-1 text-xs font-medium text-foreground">
                  {rate.toFixed(2)}x
                </span>
              </div>
            </div>

            {hasPolishVoice && (
              <p className="text-[11px] text-muted-foreground/80">
                Lektor działa lokalnie w Twojej przeglądarce i nie generuje kosztów serwerowych.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
