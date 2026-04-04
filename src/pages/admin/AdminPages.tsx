import { useMemo, useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  FileText,
  BookOpen,
  Info,
  Mail,
  Scale,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Layers,
  Search,
  Eye,
  Calendar,
  Image as ImageIcon,
  ListFilter,
  Globe,
  ArrowUpDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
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
type SortOption = "order" | "updatedAt" | "title";

function formatDate(value: number) {
  return new Date(value).toLocaleDateString("pl-PL", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminPages() {
  const pages = useQuery(api.pages.list);
  const upsert = useMutation(api.pages.upsert);
  const remove = useMutation(api.pages.remove);
  const seedDemo = useMutation(api.pages.seedDemo);

  const [form, setForm] = useState<PageForm | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [deletingId, setDeletingId] = useState<Id<"pages"> | null>(null);
  const [expandedId, setExpandedId] = useState<Id<"pages"> | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [pageTypeFilter, setPageTypeFilter] = useState<PageTypeFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("order");

  const set = (key: keyof PageForm, value: unknown) =>
    setForm((f) => (f ? { ...f, [key]: value } : f));

  const setField = (key: keyof PageForm, value: unknown) => {
    set(key, value);
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    setSubmitError(null);
  };

  const previewHtml = useMemo(() => sanitizePageHtml(form?.content), [form?.content]);

  const filteredPages = useMemo(() => {
    if (!pages) return [];

    const query = searchQuery.trim().toLowerCase();

    const filtered = pages.filter((page) => {
      const matchesQuery =
        !query ||
        page.title.toLowerCase().includes(query) ||
        page.slug.toLowerCase().includes(query) ||
        (page.excerpt ?? "").toLowerCase().includes(query);

      const matchesStatus = statusFilter === "all" || page.status === statusFilter;
      const matchesPageType = pageTypeFilter === "all" || page.pageType === pageTypeFilter;

      return matchesQuery && matchesStatus && matchesPageType;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "updatedAt") {
        return b.updatedAt - a.updatedAt;
      }
      if (sortBy === "title") {
        return a.title.localeCompare(b.title, "pl");
      }
      return a.order - b.order;
    });
  }, [pageTypeFilter, pages, searchQuery, sortBy, statusFilter]);

  const handlePreview = (slug: string) => {
    if (!slug) return;
    window.open(`/strona/${slug}`, "_blank", "noopener,noreferrer");
  };

  const handleNew = () => {
    setForm({ ...EMPTY_FORM });
    setFieldErrors({});
    setSubmitError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEdit = (page: NonNullable<typeof pages>[number]) => {
    setForm({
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
    });
    setFieldErrors({});
    setSubmitError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSave = async () => {
    if (!form) return;

    const nextErrors = validatePageInput({
      title: form.title,
      slug: form.slug,
      order: form.order,
      heroImage: form.heroImage,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
    });

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setSubmitError("Popraw oznaczone pola przed zapisaniem.");
      toast.error("Formularz zawiera błędy");
      return;
    }

    setSaving(true);
    setSubmitError(null);

    try {
      await upsert({
        id: form.id,
        title: form.title.trim(),
        slug: slugify(form.slug),
        excerpt: form.excerpt || undefined,
        content: form.content || undefined,
        status: form.status,
        pageType: form.pageType,
        isVisibleInMenu: form.isVisibleInMenu,
        isVisibleInFooter: form.isVisibleInFooter,
        order: Number(form.order),
        seoTitle: form.seoTitle || undefined,
        seoDescription: form.seoDescription || undefined,
        heroImage: form.heroImage || undefined,
      });
      toast.success(form.id ? "Strona zaktualizowana" : "Strona utworzona");
      setForm(null);
      setFieldErrors({});
      setSubmitError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Błąd zapisu";
      setSubmitError(message);
      if (message.toLowerCase().includes("slug")) {
        setFieldErrors((current) => ({ ...current, slug: message }));
      }
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: Id<"pages">) => {
    if (!confirm("Usunąć tę stronę?")) return;
    setDeletingId(id);
    try {
      await remove({ id });
      toast.success("Strona usunięta");
    } catch {
      toast.error("Błąd usuwania");
    } finally {
      setDeletingId(null);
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
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Błąd ładowania demo");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-foreground">Strony</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Statyczne podstrony portalu (O nas, Regulamin, itp.)</p>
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
            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-sm font-black text-foreground">
                  {form.id ? "Edytuj stronę" : "Nowa strona"}
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  {form.status === "draft" ? "Możesz sprawdzić szkic przed publikacją." : "Strona jest gotowa do publicznego podglądu."}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {form.slug && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePreview(slugify(form.slug))}
                    className="gap-1.5"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    {form.status === "draft" ? "Podgląd draftu" : "Podgląd strony"}
                  </Button>
                )}
                <button onClick={() => setForm(null)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted transition-colors">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            {submitError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive mb-5">
                {submitError}
              </div>
            )}

            <Tabs defaultValue="edit" className="gap-4">
              <TabsList>
                <TabsTrigger value="edit">Edycja</TabsTrigger>
                <TabsTrigger value="preview">Podgląd</TabsTrigger>
              </TabsList>

              <TabsContent value="edit" className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Tytuł *</label>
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
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Slug *</label>
                    <Input
                      value={form.slug}
                      onChange={(e) => setField("slug", e.target.value)}
                      placeholder="np. o-nas"
                      className={fieldErrors.slug ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                    />
                    <p className="text-[10px] text-muted-foreground mt-1">
                      Publiczny URL: <span className="font-mono">/strona/{form.slug || "..."}</span>
                    </p>
                    {fieldErrors.slug && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.slug}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Status</label>
                    <Select value={form.status} onValueChange={(value) => setField("status", value as Status)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Wybierz status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Szkic</SelectItem>
                        <SelectItem value="published">Opublikowana</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Typ strony</label>
                    <Select value={form.pageType} onValueChange={(value) => setField("pageType", value as PageType)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Wybierz typ" />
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
                    <label className="block text-xs font-bold text-muted-foreground mb-1">Kolejność</label>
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
                  <label className="block text-xs font-bold text-muted-foreground mb-1">Lead / zajawka</label>
                  <Textarea
                    value={form.excerpt}
                    onChange={(e) => setField("excerpt", e.target.value)}
                    placeholder="Krótki opis strony..."
                    rows={2}
                    className="resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">Treść (HTML)</label>
                  <Textarea
                    value={form.content}
                    onChange={(e) => setField("content", e.target.value)}
                    placeholder="<h2>Nagłówek</h2><p>Treść strony...</p>"
                    rows={12}
                    className="resize-y font-mono text-xs"
                  />
                  <p className="mt-1 text-[11px] text-muted-foreground">Niebezpieczne skrypty i atrybuty są usuwane automatycznie przy zapisie i w podglądzie.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-muted-foreground mb-1">Zdjęcie nagłówkowe (URL)</label>
                  <Input
                    value={form.heroImage}
                    onChange={(e) => setField("heroImage", e.target.value)}
                    placeholder="https://..."
                    className={fieldErrors.heroImage ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                  />
                  {fieldErrors.heroImage && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.heroImage}</p>}
                </div>

                <div className="flex flex-col gap-3 rounded-xl border border-border/60 bg-muted/30 p-4 sm:flex-row sm:items-center sm:gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isVisibleInMenu}
                      onChange={(e) => setField("isVisibleInMenu", e.target.checked)}
                      className="rounded"
                    />
                    <span className="text-sm font-semibold">Widoczna w menu</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isVisibleInFooter}
                      onChange={(e) => setField("isVisibleInFooter", e.target.checked)}
                      className="rounded"
                    />
                    <span className="text-sm font-semibold">Widoczna w stopce</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/40">
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground mb-1">SEO: Tytuł</label>
                    <Input
                      value={form.seoTitle}
                      onChange={(e) => setField("seoTitle", e.target.value)}
                      placeholder="Tytuł dla wyszukiwarek"
                      className={fieldErrors.seoTitle ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                    />
                    <p className="mt-1 text-[10px] text-muted-foreground">{form.seoTitle.length}/{SEO_TITLE_MAX_LENGTH}</p>
                    {fieldErrors.seoTitle && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.seoTitle}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-muted-foreground mb-1">SEO: Opis</label>
                    <Input
                      value={form.seoDescription}
                      onChange={(e) => setField("seoDescription", e.target.value)}
                      placeholder="Opis meta dla wyszukiwarek"
                      className={fieldErrors.seoDescription ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                    />
                    <p className="mt-1 text-[10px] text-muted-foreground">{form.seoDescription.length}/{SEO_DESCRIPTION_MAX_LENGTH}</p>
                    {fieldErrors.seoDescription && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.seoDescription}</p>}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="preview">
                <div className="rounded-2xl border border-border/60 bg-background overflow-hidden">
                  {form.heroImage ? (
                    <div className="relative h-48 sm:h-64 border-b border-border/60 bg-muted">
                      <img src={form.heroImage} alt={form.title || "Podgląd strony"} className="h-full w-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                      <div className="absolute left-4 top-4 flex items-center gap-2">
                        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${STATUS_COLORS[form.status]}`}>
                          {STATUS_LABELS[form.status]}
                        </span>
                        <span className="rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-semibold text-foreground shadow-sm">
                          {PAGE_TYPE_LABELS[form.pageType]}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="border-b border-border/60 bg-muted/30 px-4 py-4 flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${STATUS_COLORS[form.status]}`}>
                        {STATUS_LABELS[form.status]}
                      </span>
                      <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">
                        {PAGE_TYPE_LABELS[form.pageType]}
                      </span>
                    </div>
                  )}

                  <div className="p-6 sm:p-8 space-y-6">
                    <div className="space-y-3">
                      <h3 className="text-3xl font-black leading-tight text-foreground">
                        {form.title || "Podgląd tytułu strony"}
                      </h3>
                      {form.excerpt ? (
                        <p className="text-base leading-relaxed text-muted-foreground">{form.excerpt}</p>
                      ) : (
                        <p className="text-sm italic text-muted-foreground">Brak leadu.</p>
                      )}
                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                        <span className="rounded-full bg-muted px-2.5 py-1 font-mono">/strona/{slugify(form.slug) || "..."}</span>
                        {form.isVisibleInMenu && <span className="rounded-full bg-primary/10 px-2.5 py-1 font-semibold text-primary">Widoczna w menu</span>}
                        {form.isVisibleInFooter && <span className="rounded-full bg-primary/10 px-2.5 py-1 font-semibold text-primary">Widoczna w stopce</span>}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-border/60 bg-card p-6">
                      {previewHtml ? (
                        <div
                          className="prose prose-sm sm:prose max-w-none dark:prose-invert
                            prose-headings:font-black prose-headings:text-foreground
                            prose-p:text-foreground/80 prose-p:leading-relaxed
                            prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                            prose-strong:text-foreground
                            prose-h2:text-xl prose-h2:mt-8 prose-h2:mb-3
                            prose-h3:text-base prose-h3:mt-6 prose-h3:mb-2"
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

            <div className="flex justify-end gap-2 pt-5 mt-5 border-t border-border/40">
              <Button variant="outline" size="sm" onClick={() => setForm(null)} disabled={saving}>Anuluj</Button>
              <Button size="sm" onClick={handleSave} disabled={saving} className="gap-1.5">
                <Save className="h-3.5 w-3.5" />
                {saving ? "Zapisywanie..." : "Zapisz stronę"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
          <div className="flex-1">
            <label className="mb-1 block text-xs font-bold text-muted-foreground">Szukaj</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Szukaj po tytule, slugu lub leadzie"
                className="pl-9"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:w-[520px]">
            <div>
              <label className="mb-1 block text-xs font-bold text-muted-foreground">Status</label>
              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as StatusFilter)}>
                <SelectTrigger>
                  <SelectValue placeholder="Wszystkie statusy" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Wszystkie</SelectItem>
                  <SelectItem value="draft">Szkic</SelectItem>
                  <SelectItem value="published">Opublikowana</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-muted-foreground">Typ</label>
              <Select value={pageTypeFilter} onValueChange={(value) => setPageTypeFilter(value as PageTypeFilter)}>
                <SelectTrigger>
                  <SelectValue placeholder="Wszystkie typy" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Wszystkie</SelectItem>
                  <SelectItem value="standard">Standardowa</SelectItem>
                  <SelectItem value="about">O nas</SelectItem>
                  <SelectItem value="contact">Kontakt</SelectItem>
                  <SelectItem value="legal">Prawna</SelectItem>
                  <SelectItem value="editorial">Redakcyjna</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-muted-foreground">Sortowanie</label>
              <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sortuj" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="order">Po kolejności</SelectItem>
                  <SelectItem value="updatedAt">Po dacie aktualizacji</SelectItem>
                  <SelectItem value="title">Alfabetycznie</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <ListFilter className="h-3.5 w-3.5" />
          <span>Wyniki: {filteredPages.length}</span>
          <span className="text-muted-foreground/40">•</span>
          <span>Sortowanie: {sortBy === "order" ? "kolejność" : sortBy === "updatedAt" ? "aktualizacja" : "alfabetycznie"}</span>
        </div>
      </div>

      {pages === undefined ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : filteredPages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <FileText className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground mb-3">
            {pages.length === 0 ? "Brak stron. Załaduj demo lub dodaj ręcznie." : "Brak wyników dla aktualnych filtrów."}
          </p>
          {pages.length === 0 ? (
            <Button variant="outline" size="sm" onClick={handleSeed} disabled={seeding}>
              {seeding ? "Ładowanie..." : "Załaduj strony demo"}
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
                setPageTypeFilter("all");
                setSortBy("order");
              }}
            >
              Wyczyść filtry
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPages.map((page) => {
            const TypeIcon = PAGE_TYPE_ICONS[page.pageType];
            const isExpanded = expandedId === page._id;

            return (
              <motion.div
                key={page._id}
                layout
                className="rounded-xl border border-border bg-card overflow-hidden shadow-sm"
              >
                <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                    <TypeIcon className="h-4 w-4 text-muted-foreground" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-foreground truncate">{page.title}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_COLORS[page.status]}`}>
                        {STATUS_LABELS[page.status]}
                      </span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        {PAGE_TYPE_LABELS[page.pageType]}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                      <span className="font-mono">/strona/{page.slug}</span>
                      <span>#{page.order}</span>
                      <span>Aktualizacja: {formatDate(page.updatedAt)}</span>
                      {page.isVisibleInMenu && <span className="font-semibold text-primary">Menu</span>}
                      {page.isVisibleInFooter && <span className="font-semibold text-primary">Stopka</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 self-end sm:self-auto">
                    <button
                      onClick={() => handlePreview(page.slug)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
                      title={page.status === "draft" ? "Podgląd draftu" : "Podgląd"}
                    >
                      <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                    <button
                      onClick={() => setExpandedId((current) => (current === page._id ? null : page._id))}
                      className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
                      title="Szczegóły"
                    >
                      {isExpanded ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" /> : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
                    </button>
                    <button
                      onClick={() => handleEdit(page)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted transition-colors"
                      title="Edytuj"
                    >
                      <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                    <button
                      onClick={() => handleDelete(page._id)}
                      disabled={deletingId === page._id}
                      className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      title="Usuń"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-red-500" />
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-border/50 bg-muted/20"
                    >
                      <div className="grid gap-4 px-4 py-4 lg:grid-cols-[1.2fr_0.8fr]">
                        <div className="space-y-4">
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Lead</h3>
                            <p className="mt-1 text-sm leading-relaxed text-foreground/80">
                              {page.excerpt || "Brak leadu."}
                            </p>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="rounded-xl border border-border/60 bg-card p-3">
                              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                                <ArrowUpDown className="h-3.5 w-3.5" />
                                SEO title
                              </div>
                              <p className="mt-2 text-sm text-foreground/80">{page.seoTitle || "Brak."}</p>
                            </div>
                            <div className="rounded-xl border border-border/60 bg-card p-3">
                              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                                <Search className="h-3.5 w-3.5" />
                                SEO description
                              </div>
                              <p className="mt-2 text-sm text-foreground/80">{page.seoDescription || "Brak."}</p>
                            </div>
                          </div>

                          <div className="rounded-xl border border-border/60 bg-card p-3">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                              <Globe className="h-3.5 w-3.5" />
                              Widoczność
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2">
                              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${page.isVisibleInMenu ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                                {page.isVisibleInMenu ? "Widoczna w menu" : "Ukryta w menu"}
                              </span>
                              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${page.isVisibleInFooter ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                                {page.isVisibleInFooter ? "Widoczna w stopce" : "Ukryta w stopce"}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="rounded-xl border border-border/60 bg-card p-3">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                              <Calendar className="h-3.5 w-3.5" />
                              Aktualizacja
                            </div>
                            <p className="mt-2 text-sm text-foreground/80">{formatDate(page.updatedAt)}</p>
                          </div>

                          <div className="rounded-xl border border-border/60 bg-card p-3">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                              <ImageIcon className="h-3.5 w-3.5" />
                              Hero image
                            </div>
                            {page.heroImage ? (
                              <div className="mt-2 space-y-2">
                                <img
                                  src={page.heroImage}
                                  alt={page.title}
                                  className="h-28 w-full rounded-lg object-cover border border-border/60"
                                />
                                <p className="break-all text-xs text-muted-foreground">{page.heroImage}</p>
                              </div>
                            ) : (
                              <p className="mt-2 text-sm text-muted-foreground">Brak zdjęcia nagłówkowego.</p>
                            )}
                          </div>

                          <div className="rounded-xl border border-border/60 bg-card p-3">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                              <ExternalLink className="h-3.5 w-3.5" />
                              Akcje
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <Button variant="outline" size="sm" onClick={() => handlePreview(page.slug)} className="gap-1.5">
                                <Eye className="h-3.5 w-3.5" />
                                {page.status === "draft" ? "Podgląd draftu" : "Podgląd"}
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => handleEdit(page)} className="gap-1.5">
                                <Pencil className="h-3.5 w-3.5" />
                                Edytuj
                              </Button>
                            </div>
                          </div>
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