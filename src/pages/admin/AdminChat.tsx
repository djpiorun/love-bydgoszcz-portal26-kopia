import { useEffect, useMemo, useState } from "react";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, Loader2, MessageSquarePlus, Settings2, Sparkles, Wand2, FileText, PenSquare, LayoutPanelLeft } from "lucide-react";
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
    <div className="min-h-[calc(100vh-3.5rem)] bg-[linear-gradient(180deg,#f8fafc_0%,#eef2ff_42%,#f8fafc_100%)] p-4 sm:p-6">
      <div className="mx-auto grid max-w-[1600px] gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="rounded-[28px] border border-slate-200 bg-white/90 p-4 shadow-[0_18px_50px_rgba(15,23,42,0.06)] backdrop-blur">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.24em] text-slate-400">System</p>
              <h1 className="mt-1 text-xl font-black text-slate-950">Chat</h1>
            </div>
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="icon" className="h-10 w-10 rounded-2xl border-slate-200">
                  <Settings2 className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl rounded-[28px]">
                <DialogHeader>
                  <DialogTitle>Połączenie z modelem</DialogTitle>
                  <DialogDescription>
                    Ustaw endpoint, model i klucz API dla systemowego agenta redakcyjnego.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-2 sm:grid-cols-2">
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
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
                    <input
                      type="checkbox"
                      checked={settingsForm.isEnabled}
                      onChange={(e) => setSettingsForm((prev) => ({ ...prev, isEnabled: e.target.checked }))}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    Aktywuj połączenie
                  </label>
                  <Button onClick={handleSaveSettings} className="rounded-2xl px-5">Zapisz ustawienia</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="mt-4 grid gap-3">
            <Button onClick={handleCreateSession} className="justify-start rounded-2xl bg-slate-950 text-white hover:bg-slate-800">
              <MessageSquarePlus className="mr-2 h-4 w-4" />
              Nowa rozmowa
            </Button>
            <div className={`rounded-[22px] border px-4 py-3 text-sm ${settings?.isEnabled ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
              <p className="font-black">{settings?.isEnabled ? "Agent polaczony" : "Agent wymaga konfiguracji"}</p>
              <p className="mt-1 text-xs leading-relaxed opacity-80">
                {settings?.isEnabled
                  ? `${settings.providerLabel || "Model"} · ${settings.model}`
                  : "Otworz ustawienia i uzupelnij endpoint, model oraz klucz API."}
              </p>
            </div>
            <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3">
              <label className="mb-2 block text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Kontekst artykułu</label>
              <select
                value={selectedArticleId}
                onChange={(e) => setSelectedArticleId(e.target.value)}
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none"
              >
                <option value="">Bez kontekstu artykułu</option>
                {articles.map((article: any) => (
                  <option key={article._id} value={article._id}>
                    {article.title}
                  </option>
                ))}
              </select>
              {selectedArticle && (
                <p className="mt-2 text-xs leading-relaxed text-slate-500">
                  Aktywny kontekst: <span className="font-semibold text-slate-700">{selectedArticle.title}</span>
                </p>
              )}
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-2 text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Sesje</p>
            <ScrollArea className="h-[420px] pr-2">
              <div className="space-y-2">
                {sessions?.map((session: any) => {
                  const active = session._id === activeSessionId;
                  return (
                    <button
                      key={session._id}
                      onClick={() => setActiveSessionId(session._id)}
                      className={`w-full rounded-[20px] border px-4 py-3 text-left transition-all ${
                        active
                          ? "border-slate-900 bg-slate-900 text-white shadow-[0_16px_32px_rgba(15,23,42,0.18)]"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <p className="line-clamp-1 text-sm font-black">{session.title}</p>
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
        </aside>

        <section className="flex min-h-[780px] flex-col overflow-hidden rounded-[32px] border border-slate-200 bg-white/92 shadow-[0_24px_70px_rgba(15,23,42,0.07)]">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-3 py-1 text-[11px] font-black uppercase tracking-[0.22em] text-white">
                  <Bot className="h-3.5 w-3.5" />
                  System Chat
                </p>
                <h2 className="mt-3 text-2xl font-black text-slate-950">Agent redakcyjny portalu</h2>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-500">
                  Tworzy szkice artykułów, aktualizuje istniejące treści i proponuje zmiany wyglądu oraz struktury materiałów. Operacje na artykułach wykonują się bezpośrednio w panelu.
                </p>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Tworzenie</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">Szkice i leady</p>
                </div>
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Edycja</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">Zmiany artykułów</p>
                </div>
                <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Wygląd</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">Układ i styl</p>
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
                  Wklej pełną treść, poproś o przygotowanie szkicu artykułu albo wskaż istniejący materiał do zmian. Jeśli wybierzesz artykuł jako kontekst, agent będzie pracował na nim bezpośrednio.
                </p>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-[22px] border border-slate-200 bg-white px-4 py-4 text-left">
                    <FileText className="h-5 w-5 text-sky-600" />
                    <p className="mt-3 text-sm font-black text-slate-900">Tworzenie artykułu</p>
                  </div>
                  <div className="rounded-[22px] border border-slate-200 bg-white px-4 py-4 text-left">
                    <PenSquare className="h-5 w-5 text-emerald-600" />
                    <p className="mt-3 text-sm font-black text-slate-900">Poprawa istniejącej treści</p>
                  </div>
                  <div className="rounded-[22px] border border-slate-200 bg-white px-4 py-4 text-left">
                    <LayoutPanelLeft className="h-5 w-5 text-violet-600" />
                    <p className="mt-3 text-sm font-black text-slate-900">Zmiany układu i wyglądu</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((entry: any) => {
                  const isAssistant = entry.role === "assistant";
                  const isSystem = entry.role === "system";
                  return (
                    <div key={entry._id} className={`flex ${isAssistant || isSystem ? "justify-start" : "justify-end"}`}>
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
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>

          <div className="border-t border-slate-100 px-5 py-5 sm:px-6">
            <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-4">
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Napisz agentowi, co ma utworzyć albo zmienić w portalu..."
                className="min-h-[140px] resize-none rounded-[22px] border-slate-200 bg-white"
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs text-slate-500 ring-1 ring-slate-200">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  {selectedArticle ? `Kontekst: ${selectedArticle.title}` : "Bez aktywnego artykułu"}
                </div>
                <Button onClick={handleSend} disabled={isSending || !message.trim()} className="rounded-2xl px-5">
                  {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
                  Wyślij do agenta
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
