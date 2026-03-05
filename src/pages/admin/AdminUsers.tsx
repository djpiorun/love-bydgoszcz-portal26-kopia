import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { User, Mail, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function AdminUsers() {
  const users = useQuery(api.users.getAll);
  const updateRole = useMutation(api.users.updateRole);
  const removeUser = useMutation(api.users.remove);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const handleRoleChange = async (id: any, newRole: any) => {
    try {
      await updateRole({ id, role: newRole });
      toast.success("Rola użytkownika zaktualizowana");
    } catch (error) {
      toast.error("Błąd podczas aktualizacji roli. Upewnij się, że masz uprawnienia administratora.");
    }
  };

  const handleDeleteUser = async (id: any) => {
    if (window.confirm("Czy na pewno chcesz usunąć tego użytkownika? Ta operacja jest nieodwracalna.")) {
      try {
        await removeUser({ id });
        toast.success("Użytkownik został usunięty");
      } catch (error) {
        toast.error("Błąd podczas usuwania użytkownika. Upewnij się, że masz uprawnienia administratora.");
      }
    }
  };

  const totalPages = Math.ceil((users?.length || 0) / itemsPerPage);
  const paginatedUsers = users?.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900">Użytkownicy</h1>
        <p className="text-slate-500 mt-1">Zarządzanie kontami i uprawnieniami.</p>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                <th className="p-4 font-semibold">Użytkownik</th>
                <th className="p-4 font-semibold">Email</th>
                <th className="p-4 font-semibold">Rola</th>
                <th className="p-4 font-semibold text-right">Akcje</th>
              </tr>
            </thead>
            <tbody>
              {!users ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="p-4"><div className="h-10 bg-slate-100 rounded-full w-10 animate-pulse inline-block"></div><div className="h-5 bg-slate-100 rounded w-32 animate-pulse inline-block ml-3"></div></td>
                    <td className="p-4"><div className="h-5 bg-slate-100 rounded w-48 animate-pulse"></div></td>
                    <td className="p-4"><div className="h-8 bg-slate-100 rounded w-24 animate-pulse"></div></td>
                    <td className="p-4"><div className="h-8 bg-slate-100 rounded w-8 animate-pulse ml-auto"></div></td>
                  </tr>
                ))
              ) : paginatedUsers?.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    Brak użytkowników.
                  </td>
                </tr>
              ) : (
                paginatedUsers?.map((user) => (
                  <tr key={user._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          <img src={user.image} alt="" className="w-10 h-10 rounded-full object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                            <User className="w-5 h-5 text-slate-500" />
                          </div>
                        )}
                        <span className="font-bold text-slate-900">{user.name || "Anonim"}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Mail className="w-4 h-4" />
                        {user.email || "Brak emaila"}
                      </div>
                    </td>
                    <td className="p-4">
                      <select
                        value={user.role || "user"}
                        onChange={(e) => handleRoleChange(user._id, e.target.value)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-semibold border outline-none ${
                          user.role === 'admin' 
                            ? 'bg-purple-50 text-purple-700 border-purple-200' 
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        <option value="user">Użytkownik</option>
                        <option value="member">Członek</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDeleteUser(user._id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Usuń użytkownika"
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