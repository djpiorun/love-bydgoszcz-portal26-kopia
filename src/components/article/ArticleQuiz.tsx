import { useMemo, useState } from "react";
import { Brain, CheckCircle2, ChevronRight, RotateCcw, Share2, Sparkles } from "lucide-react";
import { toast } from "sonner";

type QuizAnswer = {
  id: string;
  answerText: string;
  isCorrect?: boolean;
  resultTag?: string;
};

type QuizQuestion = {
  id: string;
  questionText: string;
  questionImage?: string;
  answers: QuizAnswer[];
};

export type ArticleQuizData = {
  quizTitle: string;
  quizDescription: string;
  quizType: "knowledge" | "personality" | "image" | "quick_pick" | "true_false";
  questions: QuizQuestion[];
};

const QUIZ_TYPE_LABELS: Record<ArticleQuizData["quizType"], string> = {
  knowledge: "Quiz wiedzy",
  personality: "Quiz osobowości",
  image: "Quiz obrazkowy",
  quick_pick: "Quiz szybkiego wyboru",
  true_false: "Quiz true / false",
};

export default function ArticleQuiz({
  articleTitle,
  excerpt,
  quiz,
  preview = false,
}: {
  articleTitle: string;
  excerpt?: string;
  quiz: ArticleQuizData;
  preview?: boolean;
}) {
  const [started, setStarted] = useState(preview);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [finished, setFinished] = useState(false);

  const questionCount = quiz.questions.length;
  const currentQuestion = quiz.questions[currentIndex];
  const currentAnswerId = currentQuestion ? selectedAnswers[currentQuestion.id] : undefined;
  const progress = questionCount > 0 ? ((finished ? questionCount : currentIndex) / questionCount) * 100 : 0;

  const scoreResult = useMemo(() => {
    const correctAnswers = quiz.questions.reduce((count, question) => {
      const selectedId = selectedAnswers[question.id];
      const picked = question.answers.find((answer) => answer.id === selectedId);
      return count + (picked?.isCorrect ? 1 : 0);
    }, 0);

    const personalityVotes = Object.values(selectedAnswers).reduce<Record<string, number>>((acc, answerId) => {
      const answer = quiz.questions
        .flatMap((question) => question.answers)
        .find((item) => item.id === answerId);
      if (answer?.resultTag) {
        acc[answer.resultTag] = (acc[answer.resultTag] ?? 0) + 1;
      }
      return acc;
    }, {});

    const topPersonality = Object.entries(personalityVotes).sort((a, b) => b[1] - a[1])[0]?.[0];

    return {
      correctAnswers,
      topPersonality,
    };
  }, [quiz.questions, selectedAnswers]);

  const handleNext = () => {
    if (!currentQuestion || !currentAnswerId) return;
    if (currentIndex === questionCount - 1) {
      setFinished(true);
      return;
    }
    setCurrentIndex((value) => value + 1);
  };

  const handleRestart = () => {
    setStarted(preview);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setFinished(false);
  };

  const handleShare = async () => {
    const resultText =
      quiz.quizType === "personality" || quiz.quizType === "quick_pick"
        ? `Twój wynik w quizie "${quiz.quizTitle}": ${scoreResult.topPersonality ?? "Sprawdź sam"}`
        : `Twój wynik w quizie "${quiz.quizTitle}": ${scoreResult.correctAnswers}/${questionCount}`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: quiz.quizTitle, text: resultText, url: window.location.href });
        return;
      } catch {
        // Fallback below.
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(resultText);
      toast.success("Wynik quizu skopiowany");
    }
  };

  const heroCard = (
    <div className="mt-8 overflow-hidden rounded-[32px] border border-pink-200/70 bg-[radial-gradient(circle_at_top_left,_rgba(251,113,133,0.22),_transparent_40%),linear-gradient(135deg,_rgba(255,255,255,0.98),_rgba(255,245,247,0.98),_rgba(255,247,237,0.98))] p-6 shadow-[0_20px_60px_-28px_rgba(244,63,94,0.35)] sm:p-8">
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-1.5 text-xs font-black uppercase tracking-[0.25em] text-white">
          <Sparkles className="h-3.5 w-3.5" />
          Quiz
        </span>
        <span className="rounded-full border border-rose-200 bg-white/80 px-3 py-1 text-xs font-semibold text-rose-700">
          {QUIZ_TYPE_LABELS[quiz.quizType]}
        </span>
      </div>

      <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">{articleTitle}</h2>
      {excerpt && <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-700">{excerpt}</p>}

      <div className="mt-6 grid gap-4 rounded-[28px] border border-white/70 bg-white/70 p-5 backdrop-blur sm:grid-cols-[1.4fr_0.6fr]">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.22em] text-rose-600">Opis quizu</p>
          <p className="mt-2 text-base leading-relaxed text-slate-700">{quiz.quizDescription}</p>
        </div>
        <div className="grid gap-3 sm:justify-items-end">
          <div className="rounded-2xl bg-rose-50 px-4 py-3 text-center">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-rose-600">Liczba pytań</p>
            <p className="mt-1 text-3xl font-black text-slate-900">{questionCount}</p>
          </div>
          <button
            type="button"
            onClick={() => setStarted(true)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 text-sm font-black uppercase tracking-[0.2em] text-white transition-colors hover:bg-rose-600"
          >
            <Brain className="h-4 w-4" />
            Start Quiz
          </button>
        </div>
      </div>
    </div>
  );

  if (questionCount === 0) {
    return (
      <section className="mt-8 rounded-[28px] border border-dashed border-border bg-muted/20 p-6 text-center text-muted-foreground">
        {heroCard}
        <p className="mt-6">Ten quiz nie ma jeszcze pytań.</p>
      </section>
    );
  }

  if (!started) {
    return <section>{heroCard}</section>;
  }

  return (
    <section className="mt-8 space-y-6">
      {heroCard}

      {!finished && currentQuestion && (
        <div className="rounded-[32px] border border-border bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6">
            <div className="mb-3 flex items-center justify-between gap-4 text-sm">
              <span className="font-semibold text-muted-foreground">
                Pytanie {currentIndex + 1} z {questionCount}
              </span>
              <span className="font-semibold text-primary">{Math.round(((currentIndex + 1) / questionCount) * 100)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-gradient-to-r from-rose-500 to-orange-400 transition-all" style={{ width: `${progress + 100 / questionCount}%` }} />
            </div>
          </div>

          {currentQuestion.questionImage && (
            <img
              src={currentQuestion.questionImage}
              alt=""
              className="mb-5 h-60 w-full rounded-[24px] object-cover sm:h-80"
            />
          )}

          <h3 className="text-2xl font-black text-slate-900">{currentQuestion.questionText}</h3>

          <div className="mt-6 grid gap-3">
            {currentQuestion.answers.map((answer) => {
              const isSelected = currentAnswerId === answer.id;
              return (
                <button
                  key={answer.id}
                  type="button"
                  onClick={() => setSelectedAnswers((current) => ({ ...current, [currentQuestion.id]: answer.id }))}
                  className={`rounded-2xl border px-4 py-4 text-left text-base font-semibold transition-colors ${
                    isSelected
                      ? "border-rose-400 bg-rose-50 text-rose-700"
                      : "border-border bg-background text-slate-800 hover:border-rose-300 hover:bg-rose-50/40"
                  }`}
                >
                  {answer.answerText}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-2xl border border-border px-4 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted"
            >
              <RotateCcw className="h-4 w-4" />
              Zacznij od nowa
            </button>
            <button
              type="button"
              disabled={!currentAnswerId}
              onClick={handleNext}
              className={`inline-flex min-h-12 items-center gap-2 rounded-2xl px-5 text-sm font-black uppercase tracking-[0.18em] transition-colors ${
                currentAnswerId
                  ? "bg-slate-950 text-white hover:bg-rose-600"
                  : "cursor-not-allowed bg-muted text-muted-foreground"
              }`}
            >
              {currentIndex === questionCount - 1 ? "Zobacz wynik" : "Następne pytanie"}
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {finished && (
        <div className="rounded-[32px] border border-emerald-200 bg-[linear-gradient(135deg,_rgba(240,253,250,0.98),_rgba(255,255,255,0.98),_rgba(236,253,245,0.98))] p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-emerald-600">Wynik quizu</p>
              <h3 className="text-2xl font-black text-slate-900">Quiz ukończony</h3>
            </div>
          </div>

          {quiz.quizType === "personality" || quiz.quizType === "quick_pick" ? (
            <div className="mt-6 rounded-[28px] border border-emerald-100 bg-white/80 p-6">
              <p className="text-sm font-semibold text-muted-foreground">Twój typ</p>
              <p className="mt-2 text-3xl font-black text-slate-900">{scoreResult.topPersonality ?? "Brak wyniku"}</p>
            </div>
          ) : (
            <div className="mt-6 rounded-[28px] border border-emerald-100 bg-white/80 p-6">
              <p className="text-sm font-semibold text-muted-foreground">Twój wynik</p>
              <p className="mt-2 text-4xl font-black text-slate-900">
                {scoreResult.correctAnswers} / {questionCount}
              </p>
              <p className="mt-2 text-base text-slate-700">Poprawnych odpowiedzi: {scoreResult.correctAnswers}</p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-2xl border border-border px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-white"
            >
              <RotateCcw className="h-4 w-4" />
              Rozwiąż jeszcze raz
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-rose-600"
            >
              <Share2 className="h-4 w-4" />
              Udostępnij wynik
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
