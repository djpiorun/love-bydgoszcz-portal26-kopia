import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Trash2, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router";
import { useState } from "react";

export default function AdminComments() {
  const comments = useQuery(api.comments.getAll);
  const removeComment = useMutation(api.comments.remove);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const handleDelete = async (id: any) => {
    if (confirm("Czy na pewno chcesz usunąć ten komentarz?")) {
      await removeComment({ id });
      toast.success("Komentarz usunięty");
    }
  };

  const totalPages = Math.ceil((comments?.length || 0) / itemsPerPage);
  const paginatedComments = comments?.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900">Komentarze</h1>
        <p className="text-slate-500 mt-1">Moderacja komentarzy użytkowników.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                <th className="p-4 font-semibold">Autor</th>
                <th className="p-4 font-semibold">Treść</th>
                <th className="p-4 font-semibold">Data</th>
                <th className="p-4 font-semibold">Cel</th>
                <th className="p-4 font-semibold text-right">Akcje</th>
              </tr>
            </thead>
            <tbody>
              {!comments ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="p-4"><div className="h-5 bg-slate-100 rounded w-24 animate-pulse"></div></td>
                    <td className="p-4"><div className="h-5 bg-slate-100 rounded w-full animate-pulse"></div></td>
                    <td className="p-4"><div className="h-5 bg-slate-100 rounded w-24 animate-pulse"></div></td>
                    <td className="p-4"><div className="h-5 bg-slate-100 rounded w-16 animate-pulse"></div></td>
                    <td className="p-4"><div className="h-8 bg-slate-100 rounded w-8 ml-auto animate-pulse"></div></td>
                  </tr>
                ))
              ) : paginatedComments?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    Brak komentarzy.
                  </td>
                </tr>
              ) : (
                paginatedComments?.map((comment) => (
                  <tr key={comment._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                    <td className="p-4">
                      <p className="font-bold text-slate-900">{comment.authorName}</p>
                    </td>
                    <td className="p-4">
                      <p className="text-sm text-slate-600 line-clamp-2">{comment.content}</p>
                    </td>
                    <td className="p-4 text-sm text-slate-500 whitespace-nowrap">
                      {new Date(comment.createdAt).toLocaleDateString()} {new Date(comment.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </td>
                    <td className="p-4">
                      <Link 
                        to={comment.targetType === 'article' ? `/artykul/${comment.targetId}` : `/wydarzenie/${comment.targetId}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline bg-primary/10 px-2 py-1 rounded-lg whitespace-nowrap"
                        target="_blank"
                      >
                        {comment.targetType === 'article' ? 'Artykuł' : 'Wydarzenie'}
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(comment._id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-100 md:opacity-0 md:group-hover:opacity-100"
                        title="Usuń"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-200 flex items-center justify-between bg-slate-50">
            <span className="text-sm text-slate-500">
              Strona {currentPage} z {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
