import { Search, Filter, Edit, Trash2, Image as ImageIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { CATEGORIES } from "./ArticleForm";
import { useState } from "react";

export default function ArticleList({
  articles,
  filteredArticles,
  searchQuery,
  setSearchQuery,
  categoryFilter,
  setCategoryFilter,
  handleEdit,
  handleDelete
}: any) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const totalPages = Math.ceil((filteredArticles?.length || 0) / itemsPerPage);
  const paginatedArticles = filteredArticles?.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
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
              ) : paginatedArticles?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    Nie znaleziono artykułów spełniających kryteria.
                  </td>
                </tr>
              ) : (
                paginatedArticles?.map((article: any) => (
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
        
        {totalPages > 1 && (
          <div className="p-4 border-t border-border flex items-center justify-between bg-muted/20">
            <span className="text-sm text-muted-foreground">
              Strona {currentPage} z {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-border bg-background text-muted-foreground hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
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