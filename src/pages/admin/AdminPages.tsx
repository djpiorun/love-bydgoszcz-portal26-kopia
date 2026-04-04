import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Plus, Pencil, Trash2, Save, X, FileText,
  BookOpen, Info, Mail, Scale, ChevronDown, ChevronUp,
  ExternalLink, Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  slugify,
  type PageStatus as Status,
  type PageType,
  validatePageInput,
  SEO_DESCRIPTION_MAX_LENGTH,
  SEO_TITLE_MAX_LENGTH,
} from "@/lib/page-content";

type Status = "draft" | "published";
type PageType = "standard" | "contact" | "legal" | "about" | "editorial";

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
  draft: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  published: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
};

const STATUS_LABELS: Record<Status, string> = {
  draft: "Szkic",
  published: "Opublikowana",
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/ą/g, "a").replace(/ć/g, "c").replace(/ę/g, "e")
    .replace(/ł/g, "l").replace(/ń/g, "n").replace(/ó/g, "o")
    .replace(/ś/g, "s").replace(/ź/g, "z").replace(/ż/g, "z")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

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

  const set = (key: keyof PageForm, value: unknown) =>
    setForm(f => f ? { ...f, [key]: value } : f);

  const setField = (key: keyof PageForm, value: unknown) => {
    set(key, value);
    setFieldErrors((current) => ({ ...current, [key]: undefined }));
    setSubmitError(null);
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
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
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

      {/* Form */}
      <AnimatePresence>
        {form && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5"
          >
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-sm font-black text-foreground">
                {form.id ? "Edytuj stronę" : "Nowa strona"}
              </h2>
              <button onClick={() => setForm(null)} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted transition-colors">
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>

            {submitError && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {submitError}
              </div>
            )}

            {/* Row 1: title + slug */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1">Tytuł *</label>
                <Input
                  value={form.title}
                  onChange={e => {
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
                  onChange={e => setField("slug", e.target.value)}
                  placeholder="np. o-nas"
                  className={fieldErrors.slug ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                />
                <p className="text-[10px] text-muted-foreground mt-1">
                  Publiczny URL: <span className="font-mono">/strona/{form.slug || "..."}</span>
                </p>
                {fieldErrors.slug && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.slug}</p>}
              </div>
            </div>

            {/* Row 2: status + type + order */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={e => setField("status", e.target.value as Status)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                >
                  <option value="draft">Szkic</option>
                  <option value="published">Opublikowana</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1">Typ strony</label>
                <select
                  value={form.pageType}
                  onChange={e => setField("pageType", e.target.value as PageType)}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                >
                  <option value="standard">Standardowa</option>
                  <option value="about">O nas</option>
                  <option value="contact">Kontakt</option>
                  <option value="legal">Prawna</option>
                  <option value="editorial">Redakcyjna</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1">Kolejność</label>
                <Input
                  type="number"
                  value={form.order}
                  onChange={e => setField("order", Number(e.target.value))}
                  className={fieldErrors.order ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                />
                {fieldErrors.order && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.order}</p>}
              </div>
            </div>

            {/* Excerpt */}
            <div>
              <label className="block text-xs font-bold text-muted-foreground mb-1">Lead / zajawka</label>
              <Textarea
                value={form.excerpt}
                onChange={e => setField("excerpt", e.target.value)}
                placeholder="Krótki opis strony..."
                rows={2}
                className="resize-none"
              />
            </div>

            {/* Content */}
            <div>
              <label className="block text-xs font-bold text-muted-foreground mb-1">Treść (HTML)</label>
              <Textarea
                value={form.content}
                onChange={e => setField("content", e.target.value)}
                placeholder="<h2>Nagłówek</h2><p>Treść strony...</p>"
                rows={10}
                className="resize-y font-mono text-xs"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">Niebezpieczne skrypty i atrybuty są usuwane automatycznie przy zapisie.</p>
            </div>

            {/* Hero image */}
            <div>
              <label className="block text-xs font-bold text-muted-foreground mb-1">Zdjęcie nagłówkowe (URL)</label>
              <Input
                value={form.heroImage}
                onChange={e => setField("heroImage", e.target.value)}
                placeholder="https://..."
                className={fieldErrors.heroImage ? "border-destructive focus-visible:ring-destructive/30" : undefined}
              />
              {fieldErrors.heroImage && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.heroImage}</p>}
            </div>

            {/* Visibility checkboxes */}
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isVisibleInMenu}
                  onChange={e => setField("isVisibleInMenu", e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm font-semibold">Widoczna w menu</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isVisibleInFooter}
                  onChange={e => setField("isVisibleInFooter", e.target.checked)}
                  className="rounded"
                />
                <span className="text-sm font-semibold">Widoczna w stopce</span>
              </label>
            </div>

            {/* SEO */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-border/40">
              <div>
                <label className="block text-xs font-bold text-muted-foreground mb-1">SEO: Tytuł</label>
                <Input
                  value={form.seoTitle}
                  onChange={e => setField("seoTitle", e.target.value)}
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
                  onChange={e => setField("seoDescription", e.target.value)}
                  placeholder="Opis meta dla wyszukiwarek"
                  className={fieldErrors.seoDescription ? "border-destructive focus-visible:ring-destructive/30" : undefined}
                />
                <p className="mt-1 text-[10px] text-muted-foreground">{form.seoDescription.length}/{SEO_DESCRIPTION_MAX_LENGTH}</p>
                {fieldErrors.seoDescription && <p className="mt-1 text-[11px] text-destructive">{fieldErrors.seoDescription}</p>}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setForm(null)} disabled={saving}>Anuluj</Button>
              <Button size="sm" onClick={handleSave} disabled={saving} className="gap-1.5">
                <Save className="h-3.5 w-3.5" />
                {saving ? "Zapisywanie..." : "Zapisz stronę"}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List */}
      {pages === undefined ? (
        <div className="space-y-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 rounded-xl bg-muted animate-pulse" />
          ))}
        </div>
      ) : pages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center">
          <FileText className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground mb-3">Brak stron. Załaduj demo lub dodaj ręcznie.</p>
          <Button variant="outline" size="sm" onClick={handleSeed} disabled={seeding}>
            {seeding ? "Ładowanie..." : "Załaduj strony demo"}
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {pages.map(page => {
            const TypeIcon = PAGE_TYPE_ICONS[page.pageType];
            const isExpanded = expandedId === page._id;
            return (
              <motion.div
                key={page._id}
                layout
                className="rounded-xl border border-border bg-card overflow-hidden"
              >
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <TypeIcon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-foreground truncate">{page.title}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[page.status]}`}>
                        {STATUS_LABELS[page.status]}
                      </span>
                      <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                        {PAGE_TYPE_LABELS[page.pageType]}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-[11px] font-mono text-muted-foreground">/strona/{page.slug}</span>
                      <span className="text-[10px] text-muted-foreground">#{page.order}</span>
                      {page.isVisibleInMenu && (
                        <span className="text-[10px] text-primary font-semibold">Menu</span>
                      )}
                      {page.isVisibleInFooter && (
                        <span className="text-[10px] text-primary font-semibold">Stopka</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <a
                      href={`/strona/${page.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted transition-colors"
                      title="Podgląd"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                    </a>
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : page._id)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted transition-colors"
                      title="Rozwiń"
                    >
                      {isExpanded
                        ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                        : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                      }
                    </button>
                    <button
                      onClick={() => handleEdit(page)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted transition-colors"
                      title="Edytuj"
                    >
                      <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                    <button
                      onClick={() => handleDelete(page._id)}
                      disabled={deletingId === page._id}
                      className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      title="Usuń"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-red-500" />
                    </button>
                  </div>
                </div>
                <AnimatePresence>
                  {isExpanded && page.excerpt && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-3 border-t border-border/40">
                        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{page.excerpt}</p>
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