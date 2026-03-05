import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import Navbar from "@/components/Navbar";
import { Plus, Trash2, Edit, Save, ArrowLeft, Upload, Search, Filter, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { Id } from "@/convex/_generated/dataModel";

const CATEGORIES = [
  { value: "miasto", label: "Miasto" },
  { value: "rozrywka", label: "Rozrywka" },
  { value: "kultura", label: "Kultura" },
  { value: "biznes", label: "Biznes" },
  { value: "gastronomia", label: "Gastronomia" },
];

export default function AdminArticles() {
  const articles = useQuery(api.articles.getAll);
  const createArticle = useMutation(api.articles.create);
  const updateArticle = useMutation(api.articles.update);
  const removeArticle = useMutation(api.articles.remove);
  const generateUploadUrl = useMutation(api.articles.generateUploadUrl);
  const getFileUrl = useMutation(api.articles.getFileUrl);

  const [editingId, setEditingId] = useState<Id<"articles"> | "new" | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const [formData, setFormData] = useState({
    title: "",
    excerpt: "",
    content: "",
    category: "miasto" as any,
    imageUrl: "",
    author: "",
    publishedAt: new Date().toISOString().slice(0, 16),
    featured: false,
    isPatronage: false,
    tags: "",
    hideInReels: false,
  });

  const filteredArticles = useMemo(() => {
    if (!articles) return [];
    return articles.filter(article => {
      const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            article.author.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === "all" || article.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [articles, searchQuery, categoryFilter]);

  const handleEdit = (article: any) => {
    setFormData({
      title: article.title,
      excerpt: article.excerpt,
      content: article.content,
      category: article.category,
      imageUrl: article.imageUrl || "",
      author: article.author,
      publishedAt: new Date(article.publishedAt).toISOString().slice(0, 16),
      featured: article.featured || false,
      isPatronage: article.isPatronage || false,
      tags: article.tags ? article.tags.join(", ") : "",
      hideInReels: article.hideInReels || false,
    });
    setEditingId(article._id);
  };

  const handleCreateNew = () => {
    setFormData({
      title: "",
      excerpt: "",
      content: "",
      category: "miasto",
      imageUrl: "",
      author: "",
      publishedAt: new Date().toISOString().slice(0, 16),
      featured: false,
      isPatronage: false,
      tags: "",
      hideInReels: false,
    });
    setEditingId("new");
  };

  const validateForm = () => {
    if (!formData.title.trim()) return "Tytuł jest wymagany";
    if (!formData.excerpt.trim()) return "Zajawka jest wymagana";
    if (!formData.content.trim()) return "Treść jest wymagana";
    if (!formData.author.trim()) return "Autor jest wymagany";
    return null;
  };

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    const toastId = toast.loading("Wgrywanie zdjęcia...");
    try {
      const postUrl = await generateUploadUrl();
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await result.json();
      const url = await getFileUrl({ storageId });
      toast.success("Zdjęcie wgrane pomyślnie", { id: toastId });
      return url;
    } catch (error) {
      toast.error("Wystąpił błąd podczas wgrywania zdjęcia", { id: toastId });
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    const error = validateForm();
    if (error) {
      toast.error(error);
      return;
    }

    const articleData = {
      title: formData.title,
      excerpt: formData.excerpt,
      content: formData.content,
      category: formData.category,
      imageUrl: formData.imageUrl,
      author: formData.author,
      publishedAt: new Date(formData.publishedAt).getTime(),
      featured: formData.featured,
      isPatronage: formData.isPatronage,
      tags: formData.tags.split(",").map(t => t.trim()).filter(t => t),
      hideInReels: formData.hideInReels,
    };

    try {
      if (editingId === "new") {
        await createArticle(articleData);
        toast.success("Artykuł został dodany");
      } else if (editingId) {
        await updateArticle({ id: editingId, ...articleData });
        toast.success("Artykuł został zaktualizowany");
      }
      setEditingId(null);
    } catch (error) {
      toast.error("Wystąpił błąd podczas zapisywania");
    }
  };

  const handleDelete = async (id: Id<"articles">) => {
    if (confirm("Czy na pewno chcesz usunąć ten artykuł?")) {
      await removeArticle({ id });
      toast.success("Artykuł usunięty");
    }
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-24">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black">Zarządzanie Artykułami</h1>
            <p className="text-muted-foreground mt-1">Dodawaj, edytuj i zarządzaj treścią portalu</p>
          </div>
          {!editingId && (
            <button
              onClick={handleCreateNew}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors whitespace-nowrap"
            >
              <Plus className="w-5 h-5" />
              Nowy Artykuł
            </button>
          )}
        </div>

        {editingId ? (
          <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6 pb-6 border-b border-border">
              <h2 className="text-xl font-bold">{editingId === "new" ? "Tworzenie nowego artykułu" : "Edycja artykułu"}</h2>
              <button onClick={() => setEditingId(null)} className="text-muted-foreground hover:text-foreground flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" /> Wróć
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold mb-2">Tytuł artykułu</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
                  placeholder="Wprowadź chwytliwy tytuł..."
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold mb-2">Zajawka (Krótki opis)</label>
                <textarea
                  value={formData.excerpt}
                  onChange={e => setFormData({...formData, excerpt: e.target.value})}
                  className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none resize-none h-20"
                  placeholder="Krótkie streszczenie widoczne na listach..."
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold mb-2">Treść artykułu</label>
                <textarea
                  value={formData.content}
                  onChange={e => setFormData({...formData, content: e.target.value})}
                  className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none resize-y min-h-[300px]"
                  placeholder="Pełna treść artykułu..."
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Kategoria</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value as any})}
                  className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Autor</label>
                <input
                  type="text"
                  value={formData.author}
                  onChange={e => setFormData({...formData, author: e.target.value})}
                  className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
                  placeholder="Imię i nazwisko lub pseudonim"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold mb-2">Zdjęcie główne (URL lub wgraj)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.imageUrl}
                    onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                    className="flex-1 px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
                    placeholder="https://..."
                  />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    id="article-image-upload"
                    disabled={isUploading}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const url = await handleFileUpload(file);
                        if (url) setFormData({...formData, imageUrl: url});
                      }
                    }}
                  />
                  <label
                    htmlFor="article-image-upload"
                    className={`bg-muted hover:bg-muted/80 text-foreground px-4 py-2 rounded-xl font-semibold cursor-pointer flex items-center gap-2 transition-colors ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
                  >
                    <Upload className="w-4 h-4" /> Wgraj
                  </label>
                </div>
                {formData.imageUrl && (
                  <div className="mt-4 h-40 rounded-xl overflow-hidden border border-border relative w-fit">
                    <img src={formData.imageUrl} alt="Podgląd" className="h-full object-cover" />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Data publikacji</label>
                <input
                  type="datetime-local"
                  value={formData.publishedAt}
                  onChange={e => setFormData({...formData, publishedAt: e.target.value})}
                  className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Tagi (po przecinku)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={e => setFormData({...formData, tags: e.target.value})}
                  className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
                  placeholder="np. miasto, inwestycje, kultura"
                />
              </div>

              <div className="md:col-span-2 flex flex-col sm:flex-row gap-4 flex-wrap">
                <div className="flex-1 min-w-[200px] flex items-center gap-3 p-4 bg-muted/30 rounded-xl border border-border">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={formData.featured}
                    onChange={e => setFormData({...formData, featured: e.target.checked})}
                    className="w-5 h-5 rounded border-border text-primary focus:ring-primary"
                  />
                  <div>
                    <label htmlFor="featured" className="text-sm font-bold cursor-pointer block">Wyróżniony artykuł</label>
                    <p className="text-xs text-muted-foreground">Wyróżnione artykuły pojawiają się w sekcji Hero na stronie głównej.</p>
                  </div>
                </div>

                <div className="flex-1 min-w-[200px] flex items-center gap-3 p-4 bg-amber-500/10 rounded-xl border border-amber-500/20">
                  <input
                    type="checkbox"
                    id="isPatronage"
                    checked={formData.isPatronage}
                    onChange={e => setFormData({...formData, isPatronage: e.target.checked})}
                    className="w-5 h-5 rounded border-amber-500 text-amber-600 focus:ring-amber-500"
                  />
                  <div>
                    <label htmlFor="isPatronage" className="text-sm font-bold cursor-pointer block text-amber-900 dark:text-amber-500">Patronat Medialny</label>
                    <p className="text-xs text-amber-700/70 dark:text-amber-500/70">Artykuł zostanie oznaczony jako patronat i pojawi się w specjalnym sliderze.</p>
                  </div>
                </div>

                <div className="flex-1 min-w-[200px] flex items-center gap-3 p-4 bg-red-500/10 rounded-xl border border-red-500/20">
                  <input
                    type="checkbox"
                    id="hideInReels"
                    checked={formData.hideInReels}
                    onChange={e => setFormData({...formData, hideInReels: e.target.checked})}
                    className="w-5 h-5 rounded border-red-500 text-red-600 focus:ring-red-500"
                  />
                  <div>
                    <label htmlFor="hideInReels" className="text-sm font-bold cursor-pointer block text-red-900 dark:text-red-500">Ukryj w Rolkach</label>
                    <p className="text-xs text-red-700/70 dark:text-red-500/70">Artykuł nie będzie wyświetlany w zakładce Rolki (Reels).</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-border">
              <button
                onClick={() => setEditingId(null)}
                className="px-6 py-2.5 rounded-xl font-bold text-muted-foreground hover:bg-muted transition-colors"
              >
                Anuluj
              </button>
              <button
                onClick={handleSave}
                disabled={isUploading}
                className={`bg-primary text-primary-foreground px-8 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Save className="w-5 h-5" />
                Zapisz artykuł
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-card border border-border rounded-2xl p-4 mb-6 flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Szukaj po tytule lub autorze..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-muted-foreground" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
                >
                  <option value="all">Wszystkie kategorie</option>
                  {CATEGORIES.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-card border border-border rounded-3xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-muted/50 border-b border-border">
                      <th className="p-4 font-semibold text-sm text-muted-foreground">Artykuł</th>
                      <th className="p-4 font-semibold text-sm text-muted-foreground">Kategoria</th>
                      <th className="p-4 font-semibold text-sm text-muted-foreground">Autor</th>
                      <th className="p-4 font-semibold text-sm text-muted-foreground">Data</th>
                      <th className="p-4 font-semibold text-sm text-muted-foreground">Status</th>
                      <th className="p-4 font-semibold text-sm text-muted-foreground text-right">Akcje</th>
                    </tr>
                  </thead>
                  <tbody>
                    {!articles ? (
                      [...Array(5)].map((_, i) => (
                        <tr key={i} className="border-b border-border">
                          <td className="p-4"><div className="h-10 bg-muted rounded animate-pulse w-48"></div></td>
                          <td className="p-4"><div className="h-6 bg-muted rounded animate-pulse w-24"></div></td>
                          <td className="p-4"><div className="h-6 bg-muted rounded animate-pulse w-32"></div></td>
                          <td className="p-4"><div className="h-6 bg-muted rounded animate-pulse w-24"></div></td>
                          <td className="p-4"><div className="h-6 bg-muted rounded animate-pulse w-16"></div></td>
                          <td className="p-4"><div className="h-8 bg-muted rounded animate-pulse w-20 ml-auto"></div></td>
                        </tr>
                      ))
                    ) : filteredArticles.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-muted-foreground">
                          Nie znaleziono artykułów spełniających kryteria.
                        </td>
                      </tr>
                    ) : (
                      filteredArticles.map((article) => (
                        <tr key={article._id} className="border-b border-border hover:bg-muted/20 transition-colors group">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-lg bg-muted overflow-hidden flex-shrink-0 border border-border">
                                {article.imageUrl ? (
                                  <img src={article.imageUrl} alt="" className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                    <ImageIcon className="w-5 h-5" />
                                  </div>
                                )}
                              </div>
                              <div>
                                <p className="font-bold text-sm line-clamp-1">{article.title}</p>
                                <p className="text-xs text-muted-foreground line-clamp-1">{article.excerpt}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize">
                              {article.category}
                            </span>
                          </td>
                          <td className="p-4 text-sm">{article.author}</td>
                          <td className="p-4 text-sm text-muted-foreground">
                            {new Date(article.publishedAt).toLocaleDateString('pl-PL')}
                          </td>
                          <td className="p-4">
                            <div className="flex flex-col gap-1">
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
                            </div>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => handleEdit(article)}
                                className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                title="Edytuj"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(article._id)}
                                className="p-2 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Usuń"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
