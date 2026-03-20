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

  if (!isSupported) return null;

  return (
    <div className="mb-5 rounded-[1.8rem] border border-sky-200/70 bg-[linear-gradient(135deg,rgba(239,246,255,0.94),rgba(255,255,255,0.98))] p-4 shadow-[0_16px_45px_rgba(14,165,233,0.10)] sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-500 text-white shadow-lg shadow-sky-500/20">
            <AudioLines className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-black uppercase tracking-[0.18em] text-sky-700">Posłuchaj artykułu</h3>
              <span className="rounded-full border border-sky-200 bg-white/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-sky-600">
                Tani TTS
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Lektor działa lokalnie w przeglądarce po polsku, bez kosztów serwerowych i zewnętrznej subskrypcji.
            </p>
            <p className="mt-2 text-xs font-semibold text-slate-500">{status}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={start}
            className="inline-flex items-center gap-2 rounded-full bg-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-sky-700"
          >
            <Play className="h-4 w-4" />
            Odtwórz
          </button>
          <button
            type="button"
            onClick={togglePause}
            className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-4 py-2.5 text-sm font-bold text-sky-700 transition-all hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-50"
          >
            {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            {isPaused ? "Wznów" : "Pauza"}
          </button>
          <button
            type="button"
            onClick={stop}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
          >
            <Square className="h-4 w-4" />
            Stop
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-sky-100/80 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex min-w-0 items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
          <Volume2 className="h-4 w-4 text-sky-600" />
          Głos
          <select
            value={selectedVoice}
            onChange={(event) => setSelectedVoice(event.target.value)}
            className="max-w-[280px] rounded-full border border-sky-200 bg-white px-3 py-2 text-xs font-semibold normal-case tracking-normal text-slate-700 outline-none transition focus:border-sky-400"
          >
            {voices.map((voice) => (
              <option key={`${voice.name}-${voice.lang}`} value={voice.name}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
          Tempo
          <input
            type="range"
            min="0.8"
            max="1.2"
            step="0.05"
            value={rate}
            onChange={(event) => setRate(Number(event.target.value))}
            className="h-2 w-28 accent-sky-600"
          />
          <span className="rounded-full bg-white px-2 py-1 text-[11px] font-black text-sky-700">{rate.toFixed(2)}x</span>
        </label>
      </div>
    </div>
  );
}
