import { useState } from "react";
import {
  Search,
  Filter,
  Edit,
  Trash2,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Zap,
  AlertTriangle,
  ShieldCheck,
  BookmarkPlus,
  PenTool,
  Eye,
} from "lucide-react";
import { CATEGORIES } from "./ArticleForm";
import { Id } from "@/convex/_generated/dataModel";

const LABEL_OPTIONS = [
  { value: "all", label: "Wszystkie etykiety" },
  { value: "labelUrgent", label: "🔴 PILNE" },
  { value: "labelImportant", label: "🟡 WAŻNE" },
  { value: "labelOurNews", label: "🔵 Nasz tekst" },
  { value: "labelMustKnow", label: "🟣 Musisz wiedzieć" },
  { value: "labelAuthorArticle", label: "🟢 Artykuł autora" },
];

type LabelFilterKey =
  | "all"
  | "labelUrgent"
  | "labelImportant"
  | "labelOurNews"
  | "labelMustKnow"
  | "labelAuthorArticle";

type ArticleItem = {
  _id: Id<"articles">;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  publishedAt: number;
  imageUrl?: string;
  status?: string;
  slug?: string;
  featured?: boolean;
  isPatronage?: boolean;
  labelUrgent?: boolean;
  labelImportant?: boolean;
  labelOurNews?: boolean;
  labelMustKnow?: boolean;
  labelAuthorArticle?: boolean;
};

type ArticleListProps = {
  articles: ArticleItem[] | undefined;
  filteredArticles: ArticleItem[];
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  categoryFilter: string;
  setCategoryFilter: (value: string) => void;
  handleEdit: (article: ArticleItem) => void;
  handleDelete: (id: Id<"articles">) => void | Promise<void>;
};

export default function ArticleList({
  articles,
  filteredArticles,
  searchQuery,
  setSearchQuery,
  categoryFilter,
  setCategoryFilter,
  handleEdit,
  handleDelete,
}: ArticleListProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [labelFilter, setLabelFilter] = useState<LabelFilterKey>("all");
  const itemsPerPage = 10;

  const labelFiltered =
    labelFilter === "all"
      ? filteredArticles
      : filteredArticles?.filter((a) => a[labelFilter] === true);

  const totalItems = labelFiltered?.length || 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedArticles = labelFiltered?.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage,
  );

  const renderStatus = (article: ArticleItem) => {
    if (article.status === "draft") {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold bg-gray-100 text-gray-600 border border-gray-200 w-fit">
          SZKIC
        </span>
      );
    }

    if (article.status === "archived") {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 w-fit">
          ARCHIWUM
        </span>
      );
    }

    if (article.status === "scheduled") {
      return (
        <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold bg-orange-100 text-orange-700 border border-orange-200 w-fit">
          ZAPLANOWANY
        </span>
      );
    }

    return (
      <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold bg-green-100 text-green-700 border border-green-200 w-fit">
        OPUBLIKOWANY
      </span>
    );
  };

  const renderLabels = (article: ArticleItem) => (
    <>
      {article.featured && (
        <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200 w-fit">
          WYRÓŻNIONY
        </span>
      )}
      {article.isPatronage && (
        <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 w-fit">
          PATRONAT
        </span>
      )}
      {article.labelUrgent && (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold bg-red-100 text-red-800 border border-red-200 w-fit">
          <Zap className="w-2.5 h-2.5" /> PILNE
        </span>
      )}
      {article.labelImportant && (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold bg-yellow-100 text-yellow-800 border border-yellow-200 w-fit">
          <AlertTriangle className="w-2.5 h-2.5" /> WAŻNE
        </span>
      )}
      {article.labelOurNews && (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200 w-fit">
          <ShieldCheck className="w-2.5 h-2.5" /> NASZ TEKST
        </span>
      )}
      {article.labelMustKnow && (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold bg-violet-100 text-violet-800 border border-violet-200 w-fit">
          <BookmarkPlus className="w-2.5 h-2.5" /> MUSISZ WIEDZIEĆ
        </span>
      )}
      {article.labelAuthorArticle && (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold bg-teal-100 text-teal-800 border border-teal-200 w-fit">
          <PenTool className="w-2.5 h-2.5" /> ARTYKUŁ AUTORA
        </span>
      )}
    </>
  );

  const renderActions = (article: ArticleItem) => {
    const previewHref = `/${article.slug || article._id}`;

    return (
      <div className="flex items-center justify-end gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
        <a
          href={previewHref}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 text-muted-foreground hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
          title="Podgląd"
          aria-label="Podgląd artykułu"
        >
          <Eye className="w-4 h-4" />
        </a>
        <button
          onClick={() => handleEdit(article)}
          className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
          title="Edytuj"
          aria-label="Edytuj artykuł"
        >
          <Edit className="w-4 h-4" />
        </button>
        <button
          onClick={() => handleDelete(article._id)}
          className="p-2 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Usuń"
          aria-label="Usuń artykuł"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    );
  };

  return (
    <>
      <div className="bg-card border border-border rounded-2xl p-4 mb-6 flex flex-col gap-3">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Szukaj po tytule lub autorze..."
            value={searchQuery}
            onChange={(e) => {
              setCurrentPage(1);
              setSearchQuery(e.target.value);
            }}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
          />
        </div>
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
          <span className="inline-flex items-center gap-2 text-sm text-muted-foreground font-medium pr-1">
            <Filter className="w-4 h-4" />
            Filtry
          </span>
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCurrentPage(1);
              setCategoryFilter(e.target.value);
            }}
            className="w-full sm:w-auto sm:min-w-[210px] px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
          >
            <option value="all">Wszystkie kategorie</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
          <select
            value={labelFilter}
            onChange={(e) => {
              setCurrentPage(1);
              setLabelFilter(e.target.value as LabelFilterKey);
            }}
            className="w-full sm:w-auto sm:min-w-[210px] px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
          >
            {LABEL_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
        {!articles ? (
          <div className="divide-y divide-border">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="p-4">
                <div className="h-5 bg-muted rounded animate-pulse w-2/3 mb-3" />
                <div className="h-4 bg-muted rounded animate-pulse w-1/3 mb-2" />
                <div className="h-8 bg-muted rounded animate-pulse w-full" />
              </div>
            ))}
          </div>
        ) : paginatedArticles?.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            Nie znaleziono artykułów spełniających kryteria.
          </div>
        ) : (
          <>
            <div className="md:hidden divide-y divide-border">
              {paginatedArticles?.map((article) => (
                <article key={article._id} className="p-4 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-14 rounded-lg bg-muted overflow-hidden flex-shrink-0 border border-border">
                      {article.imageUrl ? (
                        <img
                          src={article.imageUrl}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm line-clamp-2">{article.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize">
                      {article.category}
                    </span>
                    <span className="text-xs text-muted-foreground">{article.author}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(article.publishedAt).toLocaleDateString("pl-PL")}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {renderStatus(article)}
                    {renderLabels(article)}
                  </div>

                  <div className="pt-1">{renderActions(article)}</div>
                </article>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[980px]">
                <thead>
                  <tr className="bg-muted/50 border-b border-border">
                    <th className="p-4 font-semibold text-sm text-muted-foreground">
                      Artykuł
                    </th>
                    <th className="p-4 font-semibold text-sm text-muted-foreground">
                      Kategoria
                    </th>
                    <th className="p-4 font-semibold text-sm text-muted-foreground">
                      Autor
                    </th>
                    <th className="p-4 font-semibold text-sm text-muted-foreground">
                      Data
                    </th>
                    <th className="p-4 font-semibold text-sm text-muted-foreground">
                      Status / Etykiety
                    </th>
                    <th className="p-4 font-semibold text-sm text-muted-foreground text-right sticky right-0 bg-muted/50">
                      Akcje
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedArticles?.map((article) => (
                    <tr
                      key={article._id}
                      className="border-b border-border hover:bg-muted/20 transition-colors group"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden flex-shrink-0 border border-border">
                            {article.imageUrl ? (
                              <img
                                src={article.imageUrl}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                <ImageIcon className="w-5 h-5" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-sm line-clamp-1">
                              {article.title}
                            </p>
                            <p className="text-xs text-muted-foreground line-clamp-1">
                              {article.excerpt}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize">
                          {article.category}
                        </span>
                      </td>
                      <td className="p-4 text-sm">{article.author}</td>
                      <td className="p-4 text-sm text-muted-foreground whitespace-nowrap">
                        {new Date(article.publishedAt).toLocaleDateString("pl-PL")}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1">{renderStatus(article)}{renderLabels(article)}</div>
                      </td>
                      <td className="p-4 text-right sticky right-0 bg-card">
                        {renderActions(article)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {totalItems > 0 && totalPages > 1 && (
          <div className="p-4 border-t border-border flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between bg-muted/20">
            <span className="text-sm text-muted-foreground">
              Strona {safePage} z {totalPages} ({totalItems} artykułów)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, Math.min(p, totalPages) - 1))}
                disabled={safePage === 1}
                className="p-2 rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, Math.min(p, totalPages) + 1))}
                disabled={safePage === totalPages}
                className="p-2 rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
