import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Id } from "@/convex/_generated/dataModel";
import ArticleEditor from "@/components/admin/ArticleEditorV2";
import ArticleList from "@/components/admin/ArticleList";

type ArticleItem = {
  _id: Id<"articles">;
  title: string;
  content: string;
  author: string;
  category: string;
  excerpt: string;
  publishedAt: number;
};

export default function AdminArticles() {
  const articles = useQuery(api.articles.getAll);
  const removeArticle = useMutation(api.articles.remove);

  const [editingArticle, setEditingArticle] = useState<ArticleItem | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editorSession, setEditorSession] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredArticles = useMemo(() => {
    if (!articles) return [];
    return articles.filter((article: ArticleItem) => {
      const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            article.author.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === "all" || article.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [articles, searchQuery, categoryFilter]);

  useEffect(() => {
    const isTargetedRemoveChildError = (message?: string) =>
      !!message &&
      window.location.pathname === "/panel/artykuly" &&
      message.includes("removeChild") &&
      message.includes("not a child of this node");

    const handleError = (event: ErrorEvent) => {
      if (!isTargetedRemoveChildError(event.message)) return;
      event.preventDefault();
      event.stopImmediatePropagation?.();
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reasonMessage =
        typeof event.reason === "string"
          ? event.reason
          : event.reason?.message;
      if (!isTargetedRemoveChildError(reasonMessage)) return;
      event.preventDefault();
      event.stopImmediatePropagation?.();
    };

    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    return () => {
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleUnhandledRejection);
    };
  }, []);

  const handleEdit = (article: ArticleItem) => {
    setEditorSession((value) => value + 1);
    setEditingArticle(article);
    setIsCreating(false);
  };

  const handleCreateNew = () => {
    setEditorSession((value) => value + 1);
    setEditingArticle(null);
    setIsCreating(true);
  };

  useEffect(() => {
    if (!(isCreating || editingArticle)) return;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [isCreating, editingArticle, editorSession]);

  const handleSaved = () => {
    setEditingArticle(null);
    setIsCreating(false);
  };

  const handleCancel = () => {
    setEditingArticle(null);
    setIsCreating(false);
  };

  const handleDelete = async (id: Id<"articles">) => {
    if (confirm("Czy na pewno chcesz usunąć ten artykuł?")) {
      try {
        await removeArticle({ id });
        toast.success("Artykuł usunięty");
      } catch (error) {
        console.error("Błąd usuwania artykułu:", error);
        toast.error("Nie udało się usunąć artykułu");
      }
    }
  };

  return (
    <>
      <div className="p-4 lg:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100">Artykuły</h1>
            <p className="text-slate-500 mt-1">Dodawaj, edytuj i zarządzaj treścią portalu</p>
          </div>
          <button
            onClick={handleCreateNew}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            Nowy Artykuł
          </button>
        </div>

        <ArticleList
          articles={articles}
          filteredArticles={filteredArticles}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          handleEdit={handleEdit}
          handleDelete={handleDelete}
        />
      </div>

      <div className={`fixed inset-0 z-[55] bg-white flex-col overflow-y-auto overflow-x-hidden overscroll-contain ${(isCreating || editingArticle) ? "flex" : "hidden"}`}>
        <ArticleEditor
          article={editingArticle ?? undefined}
          onSave={handleSaved}
          onCancel={handleCancel}
          sessionKey={editorSession}
        />
      </div>
    </>
  );
}
