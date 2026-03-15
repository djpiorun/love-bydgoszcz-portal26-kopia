import { useEffect, useMemo, useState } from "react";
import { useMutation } from "convex/react";
import { BarChart3, CheckCircle2, Lock, ListChecks, Vote, XCircle } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";

type PollOption = {
  id: string;
  text: string;
  votes: number;
};

export type ArticlePollData = {
  id: string;
  title: string;
  question: string;
  description?: string;
  type: "single" | "multiple" | "yes_no" | "scale";
  options: PollOption[];
  status: "active" | "ended" | "hidden";
  isVisible: boolean;
  isEnabled: boolean;
  startsAt?: number;
  endsAt?: number;
  showResults: "after_vote" | "always";
  limitVoting: boolean;
  minChoices?: number;
  maxChoices?: number;
  scaleMin?: number;
  scaleMax?: number;
  totalVotes: number;
  ratingSum?: number;
  ratingCount?: number;
};

function getVoterKey() {
  if (typeof window === "undefined") return "server-preview";
  const storageKey = "lb:poll-voter-key";
  const existing = window.localStorage.getItem(storageKey);
  if (existing) return existing;
  const generated = `poll-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
  window.localStorage.setItem(storageKey, generated);
  return generated;
}

function formatDateTime(ts: number) {
  return new Date(ts).toLocaleString("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function percent(votes: number, totalVotes: number) {
  if (!totalVotes) return 0;
  return Math.round((votes / totalVotes) * 100);
}

export default function ArticlePoll({
  articleId,
  poll,
  preview = false,
}: {
  articleId?: Id<"articles">;
  poll: ArticlePollData;
  preview?: boolean;
}) {
  const votePoll = useMutation(api.articles.votePoll);
  const [selected, setSelected] = useState<string[]>([]);
  const [rating, setRating] = useState<number | null>(null);
  const [voted, setVoted] = useState(preview);
  const [localPoll, setLocalPoll] = useState(poll);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLocalPoll(poll);
  }, [poll]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const votedKey = window.localStorage.getItem(`lb:poll-voted:${poll.id}`);
    if (votedKey) setVoted(true);
  }, [poll.id]);

  const now = Date.now();
  const started = localPoll.startsAt === undefined || localPoll.startsAt <= now;
  const ended = localPoll.status === "ended" || (localPoll.endsAt !== undefined && localPoll.endsAt < now);
  const active = localPoll.isVisible && localPoll.isEnabled && localPoll.status !== "hidden" && started && !ended;
  const showResults = preview || voted || localPoll.showResults === "always";

  const choiceHint = useMemo(() => {
    if (localPoll.type !== "multiple") return null;
    const min = Math.max(1, localPoll.minChoices ?? 1);
    const max = Math.max(min, localPoll.maxChoices ?? localPoll.options.length);
    return `Wybierz od ${min} do ${max} odpowiedzi`;
  }, [localPoll]);

  const averageRating = useMemo(() => {
    if (!localPoll.ratingCount) return null;
    return (localPoll.ratingSum ?? 0) / localPoll.ratingCount;
  }, [localPoll]);

  const toggleSelection = (optionId: string) => {
    if (localPoll.type === "single" || localPoll.type === "yes_no") {
      setSelected([optionId]);
      return;
    }
    setSelected((current) =>
      current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId],
    );
  };

  const handleSubmit = async () => {
    if (preview) {
      setVoted(true);
      return;
    }
    if (!articleId) return;

    if (localPoll.type === "scale") {
      if (rating === null) {
        toast.error("Wybierz ocenę");
        return;
      }
    } else if (selected.length === 0) {
      toast.error("Wybierz odpowiedź");
      return;
    }

    if (localPoll.type === "multiple") {
      const min = Math.max(1, localPoll.minChoices ?? 1);
      const max = Math.max(min, localPoll.maxChoices ?? localPoll.options.length);
      if (selected.length < min || selected.length > max) {
        toast.error(`Wybierz od ${min} do ${max} odpowiedzi`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const result = await votePoll({
        articleId,
        pollId: localPoll.id,
        voterKey: getVoterKey(),
        selections: localPoll.type === "scale" ? undefined : selected,
        rating: localPoll.type === "scale" ? rating ?? undefined : undefined,
      });
      setLocalPoll(result as ArticlePollData);
      setVoted(true);
      window.localStorage.setItem(`lb:poll-voted:${localPoll.id}`, "1");
      toast.success("Głos zapisany");
    } catch (error: any) {
      toast.error(error.message ?? "Nie udało się zapisać głosu");
    } finally {
      setSubmitting(false);
    }
  };

  if (!preview && (!localPoll.isVisible || localPoll.status === "hidden")) {
    return null;
  }

  return (
    <section className="mt-10 rounded-[28px] border border-border bg-gradient-to-br from-white to-slate-50 p-5 shadow-sm sm:p-7 dark:from-zinc-950 dark:to-zinc-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.22em] text-primary">
            <Vote className="h-3.5 w-3.5" />
            Ankieta
          </div>
          <h3 className="text-2xl font-black text-foreground">{localPoll.title}</h3>
          <p className="text-base font-semibold text-foreground">{localPoll.question}</p>
          {localPoll.description && <p className="text-sm leading-relaxed text-muted-foreground">{localPoll.description}</p>}
        </div>
        <div className="min-w-[180px] rounded-2xl border border-border bg-background/80 p-3 text-xs text-muted-foreground">
          <div className="flex items-center justify-between gap-2">
            <span>Status</span>
            <span className={`rounded-full px-2 py-1 font-semibold ${active ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}`}>
              {ended ? "Zakończona" : active ? "Aktywna" : "Oczekuje"}
            </span>
          </div>
          {localPoll.startsAt && <div className="mt-2">Start: {formatDateTime(localPoll.startsAt)}</div>}
          {localPoll.endsAt && <div className="mt-1">Koniec: {formatDateTime(localPoll.endsAt)}</div>}
          <div className="mt-2 font-semibold text-foreground">{localPoll.totalVotes} głosów</div>
        </div>
      </div>

      {!active && !preview && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          <Lock className="h-4 w-4" />
          {ended ? "Ankieta została zakończona." : "Ankieta nie jest jeszcze aktywna."}
        </div>
      )}

      {localPoll.type === "scale" ? (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {Array.from({ length: (localPoll.scaleMax ?? 5) - (localPoll.scaleMin ?? 1) + 1 }, (_, index) => {
              const value = (localPoll.scaleMin ?? 1) + index;
              const isSelected = rating === value;
              return (
                <button
                  key={value}
                  type="button"
                  disabled={!active || voted}
                  onClick={() => setRating(value)}
                  className={`rounded-2xl border px-3 py-4 text-center text-base font-black transition-colors ${
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background hover:border-primary/50 hover:bg-primary/5"
                  } ${(!active || voted) ? "cursor-default opacity-70" : ""}`}
                >
                  {value}
                </button>
              );
            })}
          </div>
          {showResults && (
            <div className="rounded-2xl border border-border bg-background/70 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <BarChart3 className="h-4 w-4 text-primary" />
                Średnia ocena: {averageRating ? averageRating.toFixed(1) : "0.0"}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">Oddanych ocen: {localPoll.ratingCount ?? 0}</p>
            </div>
          )}
        </div>
      ) : (
        <div className={`mt-5 space-y-3 ${localPoll.type === "yes_no" ? "sm:grid sm:grid-cols-3 sm:gap-3 sm:space-y-0" : ""}`}>
          {localPoll.options.map((option) => {
            const checked = selected.includes(option.id);
            const pct = percent(option.votes, localPoll.totalVotes);
            return (
              <button
                key={option.id}
                type="button"
                disabled={!active || voted}
                onClick={() => toggleSelection(option.id)}
                className={`relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-colors ${
                  checked
                    ? "border-primary bg-primary/5"
                    : "border-border bg-background hover:border-primary/40 hover:bg-muted/20"
                } ${(!active || voted) ? "cursor-default" : ""}`}
              >
                {showResults && (
                  <div
                    className="absolute inset-y-0 left-0 rounded-r-2xl bg-primary/10 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-5 w-5 items-center justify-center rounded-full border ${checked ? "border-primary bg-primary text-white" : "border-muted-foreground/30 bg-background"}`}>
                      {checked && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </div>
                    <span className="font-semibold text-foreground">{option.text}</span>
                  </div>
                  {showResults && (
                    <div className="text-right text-sm">
                      <div className="font-bold text-foreground">{pct}%</div>
                      <div className="text-xs text-muted-foreground">{option.votes} gł.</div>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1 text-xs text-muted-foreground">
          {choiceHint && (
            <div className="flex items-center gap-2">
              <ListChecks className="h-3.5 w-3.5" />
              {choiceHint}
            </div>
          )}
          {localPoll.limitVoting && (
            <div className="flex items-center gap-2">
              <Lock className="h-3.5 w-3.5" />
              Jeden głos na użytkownika / urządzenie
            </div>
          )}
          {showResults ? (
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
              <BarChart3 className="h-3.5 w-3.5" />
              Wyniki są widoczne
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <XCircle className="h-3.5 w-3.5" />
              Wyniki po oddaniu głosu
            </div>
          )}
        </div>
        <button
          type="button"
          disabled={submitting || voted || !active}
          onClick={handleSubmit}
          className={`inline-flex min-h-11 items-center justify-center rounded-2xl px-5 text-sm font-black transition-colors ${
            submitting || voted || !active
              ? "cursor-default bg-muted text-muted-foreground"
              : "bg-primary text-primary-foreground hover:bg-primary/90"
          }`}
        >
          {preview ? "Podgląd ankiety" : voted ? "Głos oddany" : submitting ? "Zapisywanie..." : "Oddaj głos"}
        </button>
      </div>
    </section>
  );
}
