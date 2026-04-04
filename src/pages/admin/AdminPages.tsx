import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowUpDown,
  BookOpen,
  Calendar,
  Eye,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Info,
  Layers,
  ListFilter,
  Mail,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Scale,
  Search,
  Trash2,
  X,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  History,
  RefreshCcw,
  ShieldAlert,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageRichTextEditor from "@/components/admin/PageRichTextEditor";
import {
  getPageVersionSummary,
  hasSlugConflict,
  isPageDeleted,
  matchesPageSearch,
  PAGE_VERSION_SOURCE_LABELS,
  sanitizePageHtml,
  slugify,
  type PageStatus as Status,
  type PageType,
  validatePageInput,
  SEO_DESCRIPTION_MAX_LENGTH,
  SEO_TITLE_MAX_LENGTH,
} from "@/lib/page-content";

interface PageForm {
  id?: Id<"pages">;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: Status;
  pageType: PageType;
  isVisibleInMenu: boolean;
  isVisibleInFooter: boolean;
  order: number;
  seoTitle: string;
  seoDescription: string;
  heroImage: string;
}

const PAGE_TYPE_LABELS: Record<PageType, string> = {
  standard: "Standardowa",
  contact: "Kontakt",
  legal: "Prawna",
  about: "O nas",
  editorial: "Redakcyjna",
};

const PAGE_TYPE_ICONS: Record<PageType, React.ElementType> = {
  standard: FileText,
  contact: Mail,
  legal: Scale,
  about: Info,
  editorial: BookOpen,
};

const STATUS_COLORS: Record<Status, string> = {
  draft: "border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-800/40 dark:bg-amber-900/30 dark:text-amber-300",
  published: "border-emerald-200 bg-emerald-100 text-emerald-800 dark:border-emerald-800/40 dark:bg-emerald-900/30 dark:text-emerald-300",
};

const STATUS_LABELS: Record<Status, string> = {
  draft: "Szkic",
  published: "Opublikowana",
};

const EMPTY_FORM: PageForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  status: "draft",
  pageType: "standard",
  isVisibleInMenu: false,
  isVisibleInFooter: false,
  order: 10,
  seoTitle: "",
  seoDescription: "",
  heroImage: "",
};

type FieldErrors = Partial<Record<keyof PageForm, string>>;
type StatusFilter = Status | "all";
type PageTypeFilter = PageType | "all";
type VisibilityFilter = "active" | "deleted" | "all";
type SortOption = "order" | "updatedAt" | "title";
type AutosaveStatus = "idle" | "dirty" | "saving" | "saved" | "error";

type VersionRecord = NonNullable<ReturnType<typeof useQuery<typeof api.pages.listVersions>>>[number];

function formatDate(value?: number) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("pl-PL", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getFormSnapshot(form: PageForm | null) {
  if (!form) return null;

  return JSON.stringify({
    title: form.title.trim(),
    slug: slugify(form.slug),
    excerpt: form.excerpt,
    content: form.content,
    status: form.status,
    pageType: form.pageType,
    isVisibleInMenu: form.isVisibleInMenu,
    isVisibleInFooter: form.isVisibleInFooter,
    order: Number(form.order),
    seoTitle: form.seoTitle,
    seoDescription: form.seoDescription,
    heroImage: form.heroImage,
  });
}

export default function AdminPages() {
  const pages = useQuery(api.pages.listForAdmin);
  const upsert = useMutation(api.pages.upsert);
  const remove = useMutation(api.pages.remove);
  const restore = useMutation(api.pages.restore);
  const rollbackToVersion = useMutation(api.pages.rollbackToVersion);
  const hardRemove = useMutation(api.pages.hardRemove);
  const seedDemo = useMutation(api.pages.seedDemo);

  const [form, setForm] = useState<PageForm | null>(null);
  const [versionPreview, setVersionPreview] = useState<VersionRecord | null>(null);
  const [rollbackingVersionId, setRollbackingVersionId] = useState<Id<"page_versions"> | null>(null);
  const [hardDeletingId, setHardDeletingId] = useState<Id<"pages"> | null>(null);
  const [discardDialogOpen, setDiscardDialogOpen] = useState(false);
  const pendingDiscardActionRef = useRef<(() => void) | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [deletingId, setDeletingId] = useState<Id<"pages"> | null>(null);
  const [restoringId, setRestoringId] = useState<Id<"pages"> | null>(null);
  const [expandedId, setExpandedId] = useState<Id<"pages"> | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [pageTypeFilter, setPageTypeFilter] = useState<PageTypeFilter>("all");
  const [visibilityFilter, setVisibilityFilter] = useState<VisibilityFilter>("active");
  const [sortBy, setSortBy] = useState<SortOption>("order");
  const [autosaveStatus, setAutosaveStatus] = useState<AutosaveStatus>("idle");
  const [lastSavedSnapshot, setLastSavedSnapshot] = useState<string | null>(null);

  const versionHistory = useQuery(
    api.pages.listVersions,
    form?.id ? { pageId: form.id } : "skip",
  );

  const previewHtml = useMemo(() => sanitizePageHtml(form?.content), [form?.content]);
  const formSnapshot = useMemo(() => getFormSnapshot(form), [form]);
  const emptySnapshot = useMemo(() => getFormSnapshot(EMPTY_FORM), []);
  const baselineSnapshot = form?.id ? lastSavedSnapshot : emptySnapshot;
  const hasUnsavedChanges = Boolean(
    form &&
      (
        autosaveStatus === "dirty" ||
        autosaveStatus === "saving" ||
        autosaveStatus === "error" ||
        (formSnapshot && baselineSnapshot && formSnapshot !== baselineSnapshot)
      ),
  );

  const resetEditorState = () => {
    setForm(null);
    setVersionPreview(null);
    setAutosaveStatus("idle");
    setLastSavedSnapshot(null);
    setFieldErrors({});
    setSubmitError(null);
  };

  const requestDiscardConfirmation = (action: () => void) => {
    if (!hasUnsavedChanges) {
      action();
      return;
    }

    pendingDiscardActionRef.current = action;
    setDiscardDialogOpen(true);
  };

  useEffect(() => {
    if (!hasUnsavedChanges) return;

    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      const targetAttr = anchor.getAttribute("target");
      const isModifiedClick = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
      const isExternal =
        !href ||
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:");

      if (targetAttr === "_blank" || isModifiedClick || isExternal) {
        return;
      }

      event.preventDefault();
      requestDiscardConfirmation(() => {
        window.location.href = anchor.href;
      });
    };

    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, [hasUnsavedChanges]);

  const handleDiscardCancel = () => {
    setDiscardDialogOpen(false);
    pendingDiscardActionRef.current = null;
  };

  const handleDiscardConfirm = () => {
    setDiscardDialogOpen(false);
    const action = pendingDiscardActionRef.current;
    pendingDiscardActionRef.current = null;
    action?.();
  };

  const setField = (key: keyof PageForm, value: unknown) => {
    setForm((current) => (current ? { ...current, [key]: value } : current));
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    setSubmitError(null);
  };

  const validateFormState = useCallback(
    (currentForm: PageForm) => {
      const nextErrors = validatePageInput({
        title: currentForm.title,
        slug: currentForm.slug,
        order: currentForm.order,
        heroImage: currentForm.heroImage,
        seoTitle: currentForm.seoTitle,
        seoDescription: currentForm.seoDescription,
      });

      if (pages && hasSlugConflict(pages, currentForm.slug, currentForm.id)) {
        nextErrors.slug = "Slug jest już zajęty przez inną stronę";
      }

      return nextErrors;
    },
    [pages],
  );

  const persistForm = useCallback(
    async ({
      currentForm,
      silent,
      closeOnSuccess,
      source,
    }: {
      currentForm: PageForm;
      silent: boolean;
      closeOnSuccess: boolean;
      source: "manual" | "autosave";
    }) => {
      const nextErrors = validateFormState(currentForm);

      if (Object.keys(nextErrors).length > 0) {
        setFieldErrors(nextErrors);
        if (source === "autosave") {
          setAutosaveStatus("dirty");
          return false;
        }

        setSubmitError("Popraw oznaczone pola przed zapisaniem.");
        toast.error("Formularz zawiera błędy");
        return false;
      }

      if (source === "manual") {
        setSaving(true);
        setSubmitError(null);
      } else {
        setAutosaveStatus("saving");
      }

      try {
        const savedId = await upsert({
          id: currentForm.id,
          title: currentForm.title.trim(),
          slug: slugify(currentForm.slug),
          excerpt: currentForm.excerpt || undefined,
          content: currentForm.content || undefined,
          status: currentForm.status,
          pageType: currentForm.pageType,
          isVisibleInMenu: currentForm.isVisibleInMenu,
          isVisibleInFooter: currentForm.isVisibleInFooter,
          order: Number(currentForm.order),
          seoTitle: currentForm.seoTitle || undefined,
          seoDescription: currentForm.seoDescription || undefined,
          heroImage: currentForm.heroImage || undefined,
          saveSource: source,
        });

        const nextForm = currentForm.id ? currentForm : { ...currentForm, id: savedId };
        const nextSnapshot = getFormSnapshot(nextForm);
        setLastSavedSnapshot(nextSnapshot);
        setFieldErrors({});
        setSubmitError(null);
        setAutosaveStatus("saved");

        if (source === "manual" && !silent) {
          toast.success(currentForm.id ? "Strona zaktualizowana" : "Strona utworzona");
        }

        if (closeOnSuccess) {
          resetEditorState();
        } else if (!currentForm.id) {
          setForm((existing) => (existing ? { ...existing, id: savedId } : existing));
        }

        return true;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Błąd zapisu";
        setSubmitError(message);
        if (message.toLowerCase().includes("slug")) {
          setFieldErrors((current) => ({ ...current, slug: message }));
        }
        setAutosaveStatus("error");
        if (!silent) {
          toast.error(message);
        }
        return false;
      } finally {
        if (source === "manual") {
          setSaving(false);
        }
      }
    },
    [upsert, validateFormState],
  );

  useEffect(() => {
    if (!form || !form.id || !formSnapshot || !lastSavedSnapshot) {
      return;
    }

    if (formSnapshot === lastSavedSnapshot) {
      if (autosaveStatus !== "saved") {
        setAutosaveStatus("saved");
      }
      return;
    }

    setAutosaveStatus("dirty");

    const timeout = window.setTimeout(() => {
      void persistForm({
        currentForm: form,
        silent: true,
        closeOnSuccess: false,
        source: "autosave",
      });
    }, 1200);

    return () => window.clearTimeout(timeout);
  }, [autosaveStatus, form, formSnapshot, lastSavedSnapshot, persistForm]);

  const filteredPages = useMemo(() => {
    if (!pages) return [];

    const filtered = pages.filter((page) => {
      const matchesDeleted =
        visibilityFilter === "all" ||
        (visibilityFilter === "deleted" ? isPageDeleted(page) : !isPageDeleted(page));

      const matchesStatus = statusFilter === "all" || page.status === statusFilter;
      const matchesPageType = pageTypeFilter === "all" || page.pageType === pageTypeFilter;

      return (
        matchesDeleted &&
        matchesStatus &&
        matchesPageType &&
        matchesPageSearch(page, searchQuery)
      );
    });

    return filtered.sort((a, b) => {
      if (sortBy === "updatedAt") {
        return (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
      }
      if (sortBy === "title") {
        return a.title.localeCompare(b.title, "pl");
      }
      return a.order - b.order;
    });
  }, [visibilityFilter, pageTypeFilter, pages, searchQuery, sortBy, statusFilter]);

  const handlePreview = (slug: string, status?: Status) => {
    if (!slug) return;
    const href = status === "draft" ? `/strona/${slug}?preview=admin` : `/strona/${slug}`;
    window.open(href, "_blank", "noopener,noreferrer");
  };

  const handleNew = () => {
    requestDiscardConfirmation(() => {
      setForm({ ...EMPTY_FORM });
      setFieldErrors({});
      setSubmitError(null);
      setAutosaveStatus("idle");
      setLastSavedSnapshot(null);
      setVersionPreview(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  const handleEdit = (page: NonNullable<typeof pages>[number]) => {
    requestDiscardConfirmation(() => {
      const nextForm: PageForm = {
        id: page._id,
        title: page.title,
        slug: page.slug,
        excerpt: page.excerpt ?? "",
        content: page.content ?? "",
        status: page.status,
        pageType: page.pageType,
        isVisibleInMenu: page.isVisibleInMenu,
        isVisibleInFooter: page.isVisibleInFooter,
        order: page.order,
        seoTitle: page.seoTitle ?? "",
        seoDescription: page.seoDescription ?? "",
        heroImage: page.heroImage ?? "",
      };

      setForm(nextForm);
      setFieldErrors({});
      setSubmitError(null);
      setVersionPreview(null);
      setLastSavedSnapshot(getFormSnapshot(nextForm));
      setAutosaveStatus("saved");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  const handleSave = async () => {
    if (!form) return;
    await persistForm({
      currentForm: form,
      silent: false,
      closeOnSuccess: true,
      source: "manual",
    });
  };

  const handleDelete = async (id: Id<"pages">) => {
    if (!confirm("Przenieść tę stronę do usuniętych?")) return;
    setDeletingId(id);
    try {
      await remove({ id });
      toast.success("Strona przeniesiona do usuniętych");
      if (form?.id === id) {
        resetEditorState();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Błąd usuwania");
    } finally {
      setDeletingId(null);
    }
  };

  const handleRestore = async (id: Id<"pages">) => {
    setRestoringId(id);
    try {
      await restore({ id });
      toast.success("Strona przywrócona");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Błąd przywracania");
    } finally {
      setRestoringId(null);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const result = await seedDemo({});
      if ((result as { skipped?: boolean }).skipped) {
        toast.info("Strony demo już istnieją");
      } else {
        toast.success("Strony demo załadowane");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Błąd ładowania demo");
    } finally {
      setSeeding(false);
    }
  };

  const handleRollback = async (versionId: Id<"page_versions">) => {
    if (!form?.id) return;
    if (!window.confirm("Przywrócić tę wersję strony? Bieżący stan zostanie zapisany do historii.")) return;

    setRollbackingVersionId(versionId);
    try {
      await rollbackToVersion({
        pageId: form.id,
        versionId,
      });
      toast.success("Przywrócono wybraną wersję");
      resetEditorState();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Błąd rollbacku");
    } finally {
      setRollbackingVersionId(null);
    }
  };

  const handleHardDelete = async (pageId: Id<"pages">, slug: string) => {
    const confirmation = window.prompt(`Aby usunąć stronę trwale, wpisz jej slug: ${slug}`);
    if (!confirmation) return;

    setHardDeletingId(pageId);
    try {
      await hardRemove({ id: pageId, confirmationSlug: confirmation });
      toast.success("Strona została usunięta trwale");
      if (form?.id === pageId) {
        resetEditorState();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Błąd trwałego usunięcia");
    } finally {
      setHardDeletingId(null);
    }
  };

  const autosaveLabel =
    autosaveStatus === "saving"
      ? "Zapisywanie..."
      : autosaveStatus === "saved"
        ? "Zapisano"
        : autosaveStatus === "error"
          ? "Błąd zapisu"
          : autosaveStatus === "dirty"
            ? "Niezapisane zmiany"
            : "Brak zmian";

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-foreground">Strony</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Statyczne podstrony portalu (O nas, Regulamin, itp.)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleSeed} disabled={seeding} className="gap-1.5 text-xs">
            <Layers className="h-3.5 w-3.5" />
            {seeding ? "Ładowanie..." : "Załaduj demo"}
          </Button>
          <Button size="sm" onClick={handleNew} className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            Nowa strona
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {form && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-black text-foreground">
                  {form.id ? "Edytuj stronę" : "Nowa strona"}
                </h2>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <span
                    className={`rounded-full border px-2 py-0.5 font-semibold ${
                      autosaveStatus === "error"
                        ? "border-destructive/30 bg-destructive/10 text-destructive"
                        : autosaveStatus === "saved"
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : autosaveStatus === "saving"
                            ? "border-primary/20 bg-primary/10 text-primary"
                            : "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    {autosaveLabel}
                  </span>
                  {form.id && <span>ID istniejącego rekordu — autosave aktywny</span>}
                  {!form.id && <span>Autosave włączy się po pierwszym zapisaniu strony</span>}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {form.slug && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePreview(form.slug)}
                    className="gap-1.5"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {form.status === "draft" ? "Podgląd draftu" : "Podgląd strony"}
                  </Button>
                )}
                <button
                  onClick={() => requestDiscardConfirmation(() => resetEditorState())}
                  className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-muted"
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            {submitError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {submitError}
              </div>
            )}

            <Tabs defaultValue="edit" className="space-y-4">
              <TabsList>
                <TabsTrigger value="edit">Edycja</TabsTrigger>
                <TabsTrigger value="preview">Podgląd</TabsTrigger>
              </TabsList>

              <TabsContent value="edit" className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-muted-foreground">Tytuł *</label>
                    <Input
                      value={form.title}
                      onChange={(e) => {
                        setField("title", e.target.value);
                        if (!form.id) setField("slug", slugify(e.target.value));
                      }}
                      placeholder="np. O nas"
                      className={fieldErrors.title ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                    />
                    {fieldErrors.title && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.title}</p>}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-muted-foreground">Slug *</label>
                    <Input
                      value={form.slug}
                      onChange={(e) => setField("slug", e.target.value)}
                      placeholder="np. o-nas"
                      className={fieldErrors.slug ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                    />
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      Publiczny URL: <span className="font-mono">/strona/{form.slug || "..."}</span>
                    </p>
                    {fieldErrors.slug && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.slug}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-muted-foreground">Status</label>
                    <Select value={form.status} onValueChange={(value) => setField("status", value as Status)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Szkic</SelectItem>
                        <SelectItem value="published">Opublikowana</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-muted-foreground">Typ strony</label>
                    <Select value={form.pageType} onValueChange={(value) => setField("pageType", value as PageType)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standardowa</SelectItem>
                        <SelectItem value="about">O nas</SelectItem>
                        <SelectItem value="contact">Kontakt</SelectItem>
                        <SelectItem value="legal">Prawna</SelectItem>
                        <SelectItem value="editorial">Redakcyjna</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-muted-foreground">Kolejność</label>
                    <Input
                      type="number"
                      value={form.order}
                      onChange={(e) => setField("order", Number(e.target.value))}
                      className={fieldErrors.order ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                    />
                    {fieldErrors.order && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.order}</p>}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-muted-foreground">Lead / zajawka</label>
                  <Textarea
                    value={form.excerpt}
                    onChange={(e) => setField("excerpt", e.target.value)}
                    placeholder="Krótki opis strony..."
                    rows={2}
                    className="resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-muted-foreground">Treść strony</label>
                    <p className="text-[11px] text-muted-foreground">
                      Użyj prostego edytora redakcyjnego. HTML pozostaje formatem docelowym, więc publiczny render i sanitizacja działają bez zmian.
                    </p>
                  </div>
                  <PageRichTextEditor
                    value={form.content}
                    onChange={(value) => setField("content", value)}
                    placeholder="Dodaj treść strony…"
                  />
                </div>

                <div className="space-y-4 border-t border-border/40 pt-4">
                  <div className="flex items-center gap-2">
                    <History className="h-4 w-4 text-muted-foreground" />
                    <h3 className="text-sm font-black text-foreground">Historia wersji</h3>
                  </div>

                  <div className="space-y-3">
                    {versionHistory === undefined ? (
                      <div className="rounded-xl border border-border/60 bg-muted/20 px-4 py-6 text-sm text-muted-foreground">
                        Ładowanie historii wersji…
                      </div>
                    ) : versionHistory.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-border/60 px-4 py-6 text-sm text-muted-foreground">
                        Brak zapisanych wersji historycznych dla tej strony.
                      </div>
                    ) : (
                      versionHistory.map((version) => (
                        <div
                          key={version._id}
                          className="flex flex-col gap-3 rounded-xl border border-border/60 bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full border border-border/60 bg-background px-2 py-0.5 text-[10px] font-semibold text-foreground">
                                {PAGE_VERSION_SOURCE_LABELS[version.source]}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {new Date(version.createdAt).toLocaleString("pl-PL")}
                              </span>
                            </div>
                            <p className="text-sm font-semibold text-foreground">{version.title}</p>
                            <p className="text-xs text-muted-foreground">
                              /strona/{version.slug} · {version.status === "published" ? "Opublikowana" : "Szkic"} · {PAGE_TYPE_LABELS[version.pageType]}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setVersionPreview(version)}
                              className="gap-1.5"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Podgląd
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={rollbackingVersionId === version._id || autosaveStatus === "saving"}
                              onClick={() => handleRollback(version._id)}
                              className="gap-1.5"
                            >
                              <RefreshCcw className="h-3.5 w-3.5" />
                              {rollbackingVersionId === version._id ? "Przywracanie..." : "Rollback"}
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-muted-foreground">Zdjęcie nagłówkowe (URL)</label>
                  <Input
                    value={form.heroImage}
                    onChange={(e) => setField("heroImage", e.target.value)}
                    placeholder="https://..."
                    className={fieldErrors.heroImage ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                  />
                  {fieldErrors.heroImage && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.heroImage}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-6">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.isVisibleInMenu}
                      onChange={(e) => setField("isVisibleInMenu", e.target.checked)}
                      className="rounded"
                    />
                    <span className="text-sm font-semibold">Widoczna w menu</span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={form.isVisibleInFooter}
                      onChange={(e) => setField("isVisibleInFooter", e.target.checked)}
                      className="rounded"
                    />
                    <span className="text-sm font-semibold">Widoczna w stopce</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-border/40 pt-2 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-muted-foreground">SEO: Tytuł</label>
                    <Input
                      value={form.seoTitle}
                      onChange={(e) => setField("seoTitle", e.target.value)}
                      placeholder="Tytuł dla wyszukiwarek"
                      className={fieldErrors.seoTitle ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                    />
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {form.seoTitle.length}/{SEO_TITLE_MAX_LENGTH}
                    </p>
                    {fieldErrors.seoTitle && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.seoTitle}</p>}
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-muted-foreground">SEO: Opis</label>
                    <Input
                      value={form.seoDescription}
                      onChange={(e) => setField("seoDescription", e.target.value)}
                      placeholder="Opis meta dla wyszukiwarek"
                      className={fieldErrors.seoDescription ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                    />
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {form.seoDescription.length}/{SEO_DESCRIPTION_MAX_LENGTH}
                    </p>
                    {fieldErrors.seoDescription && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.seoDescription}</p>}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="preview">
                <div className="overflow-hidden rounded-2xl border border-border/60 bg-background">
                  {form.heroImage ? (
                    <div className="relative h-48 w-full overflow-hidden border-b border-border/60 bg-muted">
                      <img src={form.heroImage} alt={form.title || "Podgląd"} className="h-full w-full object-cover" />
                    </div>
                  ) : null}

                  <div className="space-y-4 p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_COLORS[form.status]}`}>
                        {STATUS_LABELS[form.status]}
                      </span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        {PAGE_TYPE_LABELS[form.pageType]}
                      </span>
                      {form.isVisibleInMenu && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                          Menu
                        </span>
                      )}
                      {form.isVisibleInFooter && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                          Stopka
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-3xl font-black leading-tight text-foreground">
                        {form.title || "Podgląd tytułu strony"}
                      </h3>
                      {form.excerpt && (
                        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
                          {form.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl border border-border/60 bg-card p-5">
                      {previewHtml ? (
                        <div
                          className="prose prose-sm max-w-none dark:prose-invert sm:prose prose-headings:font-black prose-headings:text-foreground prose-p:text-foreground/80 prose-p:leading-relaxed prose-a:text-primary prose-a:no-underline hover:prose-a:underline prose-strong:text-foreground prose-h2:mb-3 prose-h2:mt-8 prose-h2:text-xl prose-h3:mb-2 prose-h3:mt-6 prose-h3:text-base"
                          dangerouslySetInnerHTML={{ __html: previewHtml }}
                        />
                      ) : (
                        <p className="text-sm italic text-muted-foreground">Brak treści do podglądu.</p>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => requestDiscardConfirmation(() => resetEditorState())}
                disabled={saving || autosaveStatus === "saving"}
              >
                Anuluj
              </Button>
              <Button size="sm" onClick={handleSave} disabled={saving} className="gap-1.5">
                <Save className="h-3.5 w-3.5" />
                {saving ? "Zapisywanie..." : "Zapisz"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AlertDialog open={discardDialogOpen} onOpenChange={setDiscardDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Niezapisane zmiany</AlertDialogTitle>
            <AlertDialogDescription>
              Masz niezapisane zmiany lub trwa autosave. Jeśli opuścisz edycję, bieżące lokalne zmiany mogą zostać utracone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleDiscardCancel}>Zostań</AlertDialogCancel>
            <AlertDialogAction onClick={handleDiscardConfirm}>Opuść bez zapisu</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={Boolean(versionPreview)} onOpenChange={(open) => !open && setVersionPreview(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Podgląd wersji</DialogTitle>
            <DialogDescription>
              {versionPreview ? getPageVersionSummary(versionPreview) : "Historia strony"}
            </DialogDescription>
          </DialogHeader>

          {versionPreview ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{new Date(versionPreview.createdAt).toLocaleString("pl-PL")}</span>
                <span>·</span>
                <span>{PAGE_VERSION_SOURCE_LABELS[versionPreview.source]}</span>
              </div>
              <div className="rounded-xl border border-border/60 bg-muted/20 p-4">
                <h2 className="text-xl font-black text-foreground">{versionPreview.title}</h2>
                {versionPreview.excerpt ? (
                  <p className="mt-2 text-sm text-muted-foreground">{versionPreview.excerpt}</p>
                ) : null}
              </div>
              <div
                className="prose prose-sm max-w-none rounded-xl border border-border/60 bg-background p-4 dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: sanitizePageHtml(versionPreview.content) }}
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      <div className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Szukaj po tytule, slugu lub excerpt..."
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ListFilter className="h-3.5 w-3.5" />
            Filtry
          </div>

          <Select value={visibilityFilter} onValueChange={(value) => setVisibilityFilter(value as VisibilityFilter)}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Widoczność" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Aktywne</SelectItem>
              <SelectItem value="deleted">Usunięte</SelectItem>
              <SelectItem value="all">Wszystkie</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as StatusFilter)}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Wszystkie statusy</SelectItem>
              <SelectItem value="draft">Szkic</SelectItem>
              <SelectItem value="published">Opublikowana</SelectItem>
            </SelectContent>
          </Select>

          <Select value={pageTypeFilter} onValueChange={(value) => setPageTypeFilter(value as PageTypeFilter)}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Typ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Wszystkie typy</SelectItem>
              <SelectItem value="standard">Standardowa</SelectItem>
              <SelectItem value="about">O nas</SelectItem>
              <SelectItem value="contact">Kontakt</SelectItem>
              <SelectItem value="legal">Prawna</SelectItem>
              <SelectItem value="editorial">Redakcyjna</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
            <SelectTrigger className="w-[170px]">
              <SelectValue placeholder="Sortowanie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="order">Po kolejności</SelectItem>
              <SelectItem value="updatedAt">Po aktualizacji</SelectItem>
              <SelectItem value="title">Alfabetycznie</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <ArrowUpDown className="h-3.5 w-3.5" />
          Wyniki: {filteredPages.length}
        </div>
      </div>

      {pages === undefined ? (
        <div className="space-y-2">
          {[1, 2, 3].map((index) => (
            <div key={index} className="h-16 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : filteredPages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <FileText className="mx-auto mb-3 h-8 w-8 text-muted-foreground/40" />
          <p className="mb-3 text-sm text-muted-foreground">Brak stron dla aktualnych filtrów.</p>
          <Button variant="outline" size="sm" onClick={handleSeed} disabled={seeding}>
            {seeding ? "Ładowanie..." : "Załaduj strony demo"}
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredPages.map((page) => {
            const TypeIcon = PAGE_TYPE_ICONS[page.pageType];
            const isExpanded = expandedId === page._id;
            const isDeleted = page.isDeleted === true;

            return (
              <motion.div
                key={page._id}
                layout
                className={`overflow-hidden rounded-xl border bg-card ${
                  isDeleted ? "border-destructive/20 opacity-85" : "border-border"
                }`}
              >
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <TypeIcon className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-foreground">{page.title}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_COLORS[page.status]}`}>
                        {STATUS_LABELS[page.status]}
                      </span>
                      {page.deletedAt && (
                        <span className="rounded-full border border-rose-200 bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:border-rose-800/40 dark:bg-rose-900/20 dark:text-rose-300">
                          Usunięta
                        </span>
                      )}
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        {PAGE_TYPE_LABELS[page.pageType]}
                      </span>
                      {isDeleted && (
                        <span className="rounded-full border border-destructive/20 bg-destructive/10 px-2 py-0.5 text-[10px] font-bold text-destructive">
                          Usunięta
                        </span>
                      )}
                    </div>

                    <div className="mt-0.5 flex flex-wrap items-center gap-3">
                      <span className="text-[11px] font-mono text-muted-foreground">/strona/{page.slug}</span>
                      <span className="text-[10px] text-muted-foreground">#{page.order}</span>
                      {page.isVisibleInMenu && (
                        <span className="text-[10px] font-semibold text-primary">Menu</span>
                      )}
                      {page.isVisibleInFooter && (
                        <span className="text-[10px] font-semibold text-primary">Stopka</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {!isDeleted && (
                      <button
                        onClick={() => handlePreview(page.slug, page.status)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-muted"
                        title={page.status === "draft" ? "Podgląd draftu" : "Podgląd strony"}
                      >
                        <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                      </button>
                    )}

                    <button
                      onClick={() => setExpandedId(isExpanded ? null : page._id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-muted"
                      title="Szczegóły"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                      )}
                    </button>

                    <button
                      onClick={() => handleEdit(page)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-muted"
                      title="Edytuj"
                    >
                      <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>

                    {isDeleted ? (
                      <button
                        onClick={() => handleHardDelete(page._id, page.slug)}
                        disabled={hardDeletingId === page._id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-destructive/10"
                        title="Usuń trwale"
                      >
                        <ShieldAlert className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleDelete(page._id)}
                        disabled={deletingId === page._id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-red-50 dark:hover:bg-red-900/20"
                        title="Przenieś do usuniętych"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-red-500" />
                      </button>
                    )}
                  </div>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-4 border-t border-border/40 px-4 pb-4 pt-4 md:grid-cols-[1.4fr_1fr]">
                        <div className="space-y-3">
                          {page.excerpt ? (
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                                Excerpt
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                {page.excerpt}
                              </p>
                            </div>
                          ) : null}

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                                SEO title
                              </p>
                              <p className="mt-1 text-xs text-foreground">{page.seoTitle || "—"}</p>
                            </div>
                            <div>
                              <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                                SEO description
                              </p>
                              <p className="mt-1 text-xs text-foreground">{page.seoDescription || "—"}</p>
                            </div>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="flex items-start gap-2 text-xs text-muted-foreground">
                              <Calendar className="mt-0.5 h-3.5 w-3.5" />
                              <span>Aktualizacja: {formatDate(page.updatedAt)}</span>
                            </div>
                            <div className="flex items-start gap-2 text-xs text-muted-foreground">
                              <Globe className="mt-0.5 h-3.5 w-3.5" />
                              <span>
                                Menu: {page.isVisibleInMenu ? "tak" : "nie"} · Stopka: {page.isVisibleInFooter ? "tak" : "nie"}
                              </span>
                            </div>
                          </div>

                          {isDeleted && (
                            <div className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                              <AlertTriangle className="mt-0.5 h-3.5 w-3.5" />
                              <span>Strona jest soft-deleted i nie pojawia się publicznie, w menu ani w stopce.</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-3">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                              Hero image
                            </p>
                            {page.heroImage ? (
                              <div className="mt-2 overflow-hidden rounded-xl border border-border/60 bg-muted">
                                <img src={page.heroImage} alt={page.title} className="h-28 w-full object-cover" />
                                <div className="border-t border-border/60 px-3 py-2 text-[11px] text-muted-foreground">
                                  {page.heroImage}
                                </div>
                              </div>
                            ) : (
                              <div className="mt-2 flex items-center gap-2 rounded-xl border border-dashed border-border/60 px-3 py-4 text-xs text-muted-foreground">
                                <ImageIcon className="h-3.5 w-3.5" />
                                Brak zdjęcia nagłówkowego
                              </div>
                            )}
                          </div>

                          {!isDeleted && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePreview(page.slug, page.status)}
                              className="w-full gap-1.5"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              {page.status === "draft" ? "Otwórz podgląd draftu" : "Otwórz stronę"}
                            </Button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}