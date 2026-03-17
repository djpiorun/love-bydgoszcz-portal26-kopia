import { useEffect, useMemo, useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, Loader2, MessageSquarePlus, Settings2, Sparkles, Wand2, FileText, PenSquare, LayoutPanelLeft, Activity, Orbit, Clock3, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

type ChatSettingsForm = {
  providerLabel: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  systemPrompt: string;
  isEnabled: boolean;
};

const quickPrompts = [
  "Stworz szkic artykulu z podanej tresci i ustaw go jako draft.",
  "Popraw lead, SEO i strukturę istniejącego artykułu.",
  "Dostosuj wygląd i układ artykułu do bardziej portalowego stylu.",
];

export default function AdminChat() {
  const adminChatApi = (api as any).adminChat;
  const settings = useQuery(adminChatApi.getSettings, {});
  const sessions = useQuery(adminChatApi.listSessions, {});
  const articles = useQuery(adminChatApi.getRecentArticles, {}) || [];

  const createSession = useMutation(adminChatApi.createSession);
  const saveSettings = useMutation(adminChatApi.saveSettings);
  const sendMessage = useAction(adminChatApi.sendMessage);
  const applyOperations = useMutation(adminChatApi.applyOperations);

  const [activeSessionId, setActiveSessionId] = useState<any>(null);
  const messages = useQuery(adminChatApi.getMessages, activeSessionId ? { sessionId: activeSessionId } : "skip") || [];

  const [message, setMessage] = useState("");
  const [selectedArticleId, setSelectedArticleId] = useState<string>("");
  const [isSending, setIsSending] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsForm, setSettingsForm] = useState<ChatSettingsForm>({
    providerLabel: "OpenAI / Codex",
    baseUrl: "https://api.openai.com/v1",
    apiKey: "",
    model: "gpt-4.1-mini",
    systemPrompt: "",
    isEnabled: false,
  });

  useEffect(() => {
    if (!activeSessionId && sessions && sessions.length > 0) {
      setActiveSessionId(sessions[0]._id);
    }
  }, [sessions, activeSessionId]);

  useEffect(() => {
    if (settings) {
      setSettingsForm({
        providerLabel: settings.providerLabel || "OpenAI / Codex",
        baseUrl: settings.baseUrl || "https://api.openai.com/v1",
        apiKey: settings.apiKey || "",
        model: settings.model || "gpt-4.1-mini",
        systemPrompt: settings.systemPrompt || "",
        isEnabled: !!settings.isEnabled,
      });
    }
  }, [settings]);

  const selectedArticle = useMemo(
    () => articles.find((article: any) => article._id === selectedArticleId),
    [articles, selectedArticleId],
  );

  const sessionCount = sessions?.length ?? 0;
  const messageCount = messages.length;
  const isConfigured = !!settings?.isEnabled;
  const activeSession = sessions?.find((session: any) => session._id === activeSessionId) || null;

  async function handleCreateSession() {
    const id = await createSession({
      title: "Nowa rozmowa",
      contextArticleId: selectedArticleId ? (selectedArticleId as any) : undefined,
    });
    setActiveSessionId(id);
  }

  async function handleSaveSettings() {
    await saveSettings({
      providerLabel: settingsForm.providerLabel,
      baseUrl: settingsForm.baseUrl.trim(),
      apiKey: settingsForm.apiKey.trim(),
      model: settingsForm.model.trim(),
      systemPrompt: settingsForm.systemPrompt.trim(),
      isEnabled: settingsForm.isEnabled,
    });
    toast.success("Ustawienia chatu zapisane");
    setIsSettingsOpen(false);
  }

  async function handleSend() {
    const trimmed = message.trim();
    if (!trimmed || isSending) return;

    setIsSending(true);
    try {
      let sessionId = activeSessionId;
      if (!sessionId) {
        sessionId = await createSession({
          title: trimmed.slice(0, 48),
          contextArticleId: selectedArticleId ? (selectedArticleId as any) : undefined,
        });
        setActiveSessionId(sessionId);
      }

      const result = await sendMessage({
        sessionId,
        message: trimmed,
        contextArticleId: selectedArticleId ? (selectedArticleId as any) : undefined,
      });

      if (result.operations?.length) {
        const applied = await applyOperations({
          sessionId,
          operationsJson: JSON.stringify(result.operations),
        });
        if (applied.length > 0) {
          toast.success(`Agent wykonal ${applied.length} operacj${applied.length === 1 ? "e" : applied.length < 5 ? "e" : "i"}.`);
        }
      }

      setMessage("");
    } catch (error: any) {
      toast.error(error?.message || "Nie udalo sie wyslac wiadomosci do agenta.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.10),transparent_22%),linear-gradient(180deg,#f8fafc_0%,#f1f5f9_45%,#f8fafc_100%)] p-4 md:p-8">
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 py-8 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_24px_70px_rgba(15,23,42,0.24)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-slate-950">Polaczenie z Codex / ChatGPT</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  Ustaw endpoint OpenAI-compatible, model i klucz API dla systemowego agenta redakcyjnego.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="rounded-2xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-50"
              >
                Zamknij
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Nazwa integracji</label>
                <Input value={settingsForm.providerLabel} onChange={(e) => setSettingsForm((prev) => ({ ...prev, providerLabel: e.target.value }))} />
              </div>
              <div className="sm:col-span-1">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Model</label>
                <Input value={settingsForm.model} onChange={(e) => setSettingsForm((prev) => ({ ...prev, model: e.target.value }))} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Base URL</label>
                <Input value={settingsForm.baseUrl} onChange={(e) => setSettingsForm((prev) => ({ ...prev, baseUrl: e.target.value }))} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Klucz API</label>
                <Input type="password" value={settingsForm.apiKey} onChange={(e) => setSettingsForm((prev) => ({ ...prev, apiKey: e.target.value }))} />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Prompt systemowy</label>
                <Textarea value={settingsForm.systemPrompt} onChange={(e) => setSettingsForm((prev) => ({ ...prev, systemPrompt: e.target.value }))} className="min-h-[160px] resize-none" />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={settingsForm.isEnabled}
                  onChange={(e) => setSettingsForm((prev) => ({ ...prev, isEnabled: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300"
                />
                Aktywuj połączenie
              </label>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => setIsSettingsOpen(false)} className="rounded-2xl px-5">
                  Anuluj
                </Button>
                <Button onClick={handleSaveSettings} className="rounded-2xl px-5">Zapisz ustawienia</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-[1600px] flex-col gap-6">
        <section className="overflow-hidden rounded-[32px] border border-slate-200 bg-[linear-gradient(135deg,#ffffff_0%,#f8fafc_48%,#ecfeff_100%)] text-slate-950 shadow-[0_24px_70px_rgba(15,23,42,0.08)]">
          <div className="grid gap-6 px-6 py-6 md:px-8 md:py-8 xl:grid-cols-[minmax(0,1.2fr)_360px]">
            <div className="relative">
              <div className="absolute -left-8 top-0 h-40 w-40 rounded-full bg-sky-300/30 blur-3xl" />
              <div className="relative">
                <p className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-black uppercase tracking-[0.22em] text-sky-700">
                  <Orbit className="h-3.5 w-3.5" />
                  System Chat
                </p>
                <h1 className="mt-4 max-w-3xl text-3xl font-black tracking-tight text-slate-950 md:text-4xl">Panel rozmow z agentem redakcyjnym</h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 md:text-[15px]">
                  Jedno miejsce do szkicow artykulow, korekt tresci i zmian layoutu. Widok zostal uporzadkowany tak, zeby sesje, kontekst i sama rozmowa tworzyly jeden spójny workflow redakcyjny.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Stan</p>
                    <p className="mt-1 text-sm font-semibold text-slate-950">{isConfigured ? "Polaczenie aktywne" : "Wymaga konfiguracji"}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Sesje</p>
                    <p className="mt-1 text-sm font-semibold text-slate-950">{sessionCount}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Wiadomosci</p>
                    <p className="mt-1 text-sm font-semibold text-slate-950">{messageCount}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-3 rounded-[28px] border border-slate-200 bg-white p-4">
              <div className="rounded-[24px] border border-sky-200 bg-[linear-gradient(135deg,#eff6ff_0%,#ecfeff_100%)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-sky-700">Integracja AI</p>
                    <p className="mt-1 text-lg font-black text-slate-950">Codex / ChatGPT</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Tutaj podlaczasz model OpenAI. Ustaw `Base URL`, `API Key` i nazwę modelu, np. `gpt-4.1-mini`.
                    </p>
                  </div>
                  <Button onClick={() => setIsSettingsOpen(true)} className="rounded-2xl bg-slate-950 px-4 text-white hover:bg-slate-800">
                    <Settings2 className="mr-2 h-4 w-4" />
                    Polacz z Codex / ChatGPT
                  </Button>
                </div>
              </div>

              <div className="flex items-start justify-between gap-3 rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Bieżąca konfiguracja</p>
                  <p className="mt-1 text-lg font-black text-slate-950">{settings?.providerLabel || "OpenAI / Codex"}</p>
                  <p className="mt-1 text-xs text-slate-500">{settings?.model || "gpt-4.1-mini"}</p>
                </div>
                <div className={`rounded-full px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] ${isConfigured ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                  {isConfigured ? "Polaczono" : "Nieaktywne"}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-[22px] border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-2 text-slate-600">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    <span className="text-[11px] font-black uppercase tracking-[0.18em]">Status</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-950">{isConfigured ? "Gotowy do pracy" : "Skonfiguruj model"}</p>
                </div>
                <div className="rounded-[22px] border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-2 text-slate-600">
                    <Clock3 className="h-4 w-4 text-sky-500" />
                    <span className="text-[11px] font-black uppercase tracking-[0.18em]">Aktywna sesja</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm font-semibold text-slate-950">{activeSession?.title || "Brak aktywnej sesji"}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
          <aside className="rounded-[30px] border border-slate-200 bg-white/90 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.06)] backdrop-blur">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.24em] text-slate-400">Nawigacja</p>
                <h2 className="mt-1 text-xl font-black text-slate-950">Sesje i kontekst</h2>
              </div>
              <Button onClick={handleCreateSession} className="rounded-2xl bg-slate-950 px-4 text-white hover:bg-slate-800">
                <MessageSquarePlus className="mr-2 h-4 w-4" />
                Nowa
              </Button>
            </div>

            <div className="mt-4 grid gap-3">
              <div className={`rounded-[24px] border px-4 py-4 text-sm ${isConfigured ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  <p className="font-black">{isConfigured ? "Agent polaczony" : "Agent wymaga konfiguracji"}</p>
                </div>
                <p className="mt-2 text-xs leading-relaxed opacity-80">
                  {isConfigured
                    ? `${settings.providerLabel || "Model"} · ${settings.model}`
                    : "Otworz ustawienia i uzupelnij endpoint, model oraz klucz API."}
                </p>
              </div>

              {!isConfigured && (
                <button
                  onClick={() => setIsSettingsOpen(true)}
                  className="w-full rounded-[24px] border border-sky-200 bg-sky-50 px-4 py-4 text-left transition-colors hover:bg-sky-100"
                >
                  <div className="flex items-center gap-2 text-sky-700">
                    <Settings2 className="h-4 w-4" />
                    <p className="text-[11px] font-black uppercase tracking-[0.18em]">Ustawienia polaczenia</p>
                  </div>
                  <p className="mt-2 text-sm font-black text-slate-950">Polacz panel z Codex / ChatGPT</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Kliknij tutaj, aby wpisac `Base URL`, `API Key` i model.
                  </p>
                </button>
              )}

              <div className="rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-4">
                <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Kontekst artykulu</label>
                <select
                  value={selectedArticleId}
                  onChange={(e) => setSelectedArticleId(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none"
                >
                  <option value="">Bez kontekstu artykulu</option>
                  {articles.map((article: any) => (
                    <option key={article._id} value={article._id}>
                      {article.title}
                    </option>
                  ))}
                </select>
                <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-3">
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">Wybrany material</p>
                  <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900">{selectedArticle?.title || "Brak aktywnego kontekstu"}</p>
                </div>
              </div>

              <div className="rounded-[24px] border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Sesje</p>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">{sessionCount}</span>
                </div>
                <ScrollArea className="mt-3 h-[460px] pr-2">
                  <div className="space-y-2">
                    {sessions?.map((session: any) => {
                      const active = session._id === activeSessionId;
                      return (
                        <button
                          key={session._id}
                          onClick={() => setActiveSessionId(session._id)}
                          className={`w-full rounded-[22px] border px-4 py-3 text-left transition-all ${
                            active
                              ? "border-slate-900 bg-[linear-gradient(135deg,#0f172a,#1e293b)] text-white shadow-[0_16px_32px_rgba(15,23,42,0.18)]"
                              : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="line-clamp-1 text-sm font-black">{session.title}</p>
                            <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                          </div>
                          {session.lastMessagePreview ? (
                            <p className={`mt-1 line-clamp-2 text-xs leading-relaxed ${active ? "text-slate-300" : "text-slate-500"}`}>
                              {session.lastMessagePreview}
                            </p>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </aside>

          <section className="flex min-h-[820px] flex-col overflow-hidden rounded-[32px] border border-slate-200 bg-white/92 shadow-[0_24px_70px_rgba(15,23,42,0.07)]">
            <div className="border-b border-slate-100 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] px-5 py-5 sm:px-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-3 py-1 text-[11px] font-black uppercase tracking-[0.22em] text-white">
                    <Bot className="h-3.5 w-3.5" />
                    Redakcja AI
                  </p>
                  <h2 className="mt-3 text-2xl font-black text-slate-950">Agent redakcyjny portalu</h2>
                  <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-500">
                    Sesje, gotowe prompty i kontekst artykulu zostaly zebrane w jeden uklad. Rozmowa ma prowadzic redaktora od briefu do gotowych zmian bez przeskakiwania miedzy modulami.
                  </p>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3">
                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Tworzenie</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">Szkice i leady</p>
                  </div>
                  <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3">
                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Edycja</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">Zmiany artykulow</p>
                  </div>
                  <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3">
                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Wyglad</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">Uklad i styl</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
              <div className="flex flex-wrap gap-2">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => setMessage(prompt)}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-100"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            <ScrollArea className="flex-1 px-5 py-5 sm:px-6">
            {messages.length === 0 ? (
              <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-[28px] border border-dashed border-slate-200 bg-[linear-gradient(180deg,#f8fafc,#ffffff)] px-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-slate-950 text-white shadow-[0_18px_40px_rgba(15,23,42,0.16)]">
                  <Wand2 className="h-7 w-7" />
                </div>
                <h3 className="mt-5 text-2xl font-black text-slate-950">Zacznij rozmowę z agentem</h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-500">
                  Wklej pelna tresc, popros o przygotowanie szkicu artykulu albo wskaz istniejacy material do zmian. Jesli wybierzesz artykul jako kontekst, agent bedzie pracowal na nim bezposrednio.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-[22px] border border-slate-200 bg-white px-4 py-4 text-left">
                    <FileText className="h-5 w-5 text-sky-600" />
                    <p className="mt-3 text-sm font-black text-slate-900">Tworzenie artykulu</p>
                  </div>
                  <div className="rounded-[22px] border border-slate-200 bg-white px-4 py-4 text-left">
                    <PenSquare className="h-5 w-5 text-emerald-600" />
                    <p className="mt-3 text-sm font-black text-slate-900">Poprawa istniejacej tresci</p>
                  </div>
                  <div className="rounded-[22px] border border-slate-200 bg-white px-4 py-4 text-left">
                    <LayoutPanelLeft className="h-5 w-5 text-violet-600" />
                    <p className="mt-3 text-sm font-black text-slate-900">Zmiany ukladu i wygladu</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((entry: any) => {
                  const isAssistant = entry.role === "assistant";
                  const isSystem = entry.role === "system";
                  return (
                    <div key={entry._id} className={`flex items-end gap-3 ${isAssistant || isSystem ? "justify-start" : "justify-end"}`}>
                      {(isAssistant || isSystem) && (
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${isSystem ? "bg-amber-100 text-amber-700" : "bg-slate-950 text-white"}`}>
                          {isSystem ? <Sparkles className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                        </div>
                      )}
                      <div
                        className={`max-w-[880px] rounded-[26px] px-5 py-4 shadow-[0_12px_30px_rgba(15,23,42,0.05)] ${
                          isSystem
                            ? "border border-amber-200 bg-amber-50 text-amber-950"
                            : isAssistant
                              ? "border border-slate-200 bg-slate-50 text-slate-900"
                              : "bg-slate-950 text-white"
                        }`}
                      >
                        <p className="mb-2 text-[11px] font-black uppercase tracking-[0.2em] opacity-70">
                          {isSystem ? "System" : isAssistant ? "Agent" : "Ty"}
                        </p>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">{entry.content}</p>
                      </div>
                      {!isAssistant && !isSystem && (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-600 text-white">
                          <PenSquare className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            </ScrollArea>

            <div className="border-t border-slate-100 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] px-5 py-5 sm:px-6">
              <div className="rounded-[30px] border border-slate-200 bg-slate-50 p-4 shadow-inner">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs text-slate-500 ring-1 ring-slate-200">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    {selectedArticle ? `Kontekst: ${selectedArticle.title}` : "Bez aktywnego artykulu"}
                  </div>
                  <div className="rounded-full bg-slate-900 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-white">
                    {isSending ? "Agent pracuje" : "Gotowe do wysylki"}
                  </div>
                </div>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Napisz agentowi, co ma utworzyc albo zmienic w portalu..."
                  className="min-h-[140px] resize-none rounded-[22px] border-slate-200 bg-white"
                />
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs leading-relaxed text-slate-500">
                    Najlepiej podaj cel, ton publikacji i oczekiwany rezultat. Jesli pracujesz na artykule, wybierz go w panelu bocznym.
                  </p>
                  <Button onClick={handleSend} disabled={isSending || !message.trim()} className="rounded-2xl px-5">
                    {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
                    Wyslij do agenta
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
