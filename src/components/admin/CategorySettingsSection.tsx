import { Tag, Plus, Pencil, Trash2, X, Check, GripVertical } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";
import { Id } from "@/convex/_generated/dataModel";

type CategoryItem = {
  _id?: Id<"category_settings">;
  key: string;
  label: string;
  description?: string;
  color?: string;
  order: number;
  isActive: boolean;
  isDefault?: boolean;
};

export default function CategorySettingsSection() {
  const categories = useQuery(api.settings.getCategories);
  const saveCategory = useMutation(api.settings.saveCategory);
  const deleteCategory = useMutation(api.settings.deleteCategory);
  const seedDefaultCategories = useMutation(api.settings.seedDefaultCategories);

  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState<Omit<CategoryItem, "_id">>({
    key: "",
    label: "",
    description: "",
    color: "#3b82f6",
    order: 99,
    isActive: true,
  });

  const handleSaveCategory = async (cat: CategoryItem) => {
    if (!cat.key.trim() || !cat.label.trim()) {
      toast.error("Klucz i nazwa kategorii są wymagane");
      return;
    }
    try {
      await saveCategory({
        id: cat._id,
        key: cat.key.trim().toLowerCase(),
        label: cat.label.trim(),
        description: cat.description,
        color: cat.color,
        order: cat.order,
        isActive: cat.isActive,
        isDefault: cat.isDefault,
      });
      toast.success("Kategoria zapisana");
      setEditingCategory(null);
      setIsAddingCategory(false);
      setNewCategory({ key: "", label: "", description: "", color: "#3b82f6", order: 99, isActive: true });
    } catch (error) {
      toast.error("Błąd podczas zapisywania kategorii");
    }
  };

  const handleDeleteCategory = async (id: Id<"category_settings">, isDefault?: boolean) => {
    if (isDefault) {
      toast.error("Nie można usunąć domyślnej kategorii systemowej");
      return;
    }
    try {
      await deleteCategory({ id });
      toast.success("Kategoria usunięta");
    } catch (error) {
      toast.error("Błąd podczas usuwania kategorii");
    }
  };

  const handleSeedCategories = async () => {
    try {
      await seedDefaultCategories({});
      toast.success("Domyślne kategorie zostały zainicjalizowane");
    } catch (error) {
      toast.error("Błąd inicjalizacji kategorii");
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Tag className="w-5 h-5 text-primary" />
          Kategorie artykułów
        </h2>
        <div className="flex gap-2">
          {(!categories || categories.length === 0) && (
            <button
              onClick={handleSeedCategories}
              className="text-sm px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 font-semibold transition-colors"
            >
              Inicjalizuj domyślne
            </button>
          )}
          <button
            onClick={() => { setIsAddingCategory(true); setEditingCategory(null); }}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-xl font-bold text-sm hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" /> Dodaj kategorię
          </button>
        </div>
      </div>

      {isAddingCategory && (
        <div className="mb-4 p-4 rounded-2xl border-2 border-primary/30 bg-primary/5">
          <p className="font-bold text-sm mb-3 text-primary">Nowa kategoria</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-600">Klucz (slug)</label>
              <input
                type="text"
                placeholder="np. sport"
                value={newCategory.key}
                onChange={e => setNewCategory(p => ({ ...p, key: e.target.value.toLowerCase().replace(/\s+/g, '-') }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-600">Nazwa wyświetlana</label>
              <input
                type="text"
                placeholder="np. Sport"
                value={newCategory.label}
                onChange={e => setNewCategory(p => ({ ...p, label: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-600">Opis (opcjonalny)</label>
              <input
                type="text"
                placeholder="Krótki opis kategorii"
                value={newCategory.description || ""}
                onChange={e => setNewCategory(p => ({ ...p, description: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-600">Kolor</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={newCategory.color || "#3b82f6"}
                  onChange={e => setNewCategory(p => ({ ...p, color: e.target.value }))}
                  className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer"
                />
                <input
                  type="text"
                  value={newCategory.color || "#3b82f6"}
                  onChange={e => setNewCategory(p => ({ ...p, color: e.target.value }))}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 text-slate-600">Kolejność</label>
              <input
                type="number"
                value={newCategory.order}
                onChange={e => setNewCategory(p => ({ ...p, order: parseInt(e.target.value) || 99 }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input
                type="checkbox"
                id="newCatActive"
                checked={newCategory.isActive}
                onChange={e => setNewCategory(p => ({ ...p, isActive: e.target.checked }))}
                className="w-4 h-4 rounded"
              />
              <label htmlFor="newCatActive" className="text-sm font-semibold text-slate-700">Aktywna</label>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => handleSaveCategory(newCategory)}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-green-700 transition-colors"
            >
              <Check className="w-4 h-4" /> Zapisz
            </button>
            <button
              onClick={() => { setIsAddingCategory(false); setNewCategory({ key: "", label: "", description: "", color: "#3b82f6", order: 99, isActive: true }); }}
              className="flex items-center gap-2 bg-slate-100 text-slate-700 px-4 py-2 rounded-xl font-bold text-sm hover:bg-slate-200 transition-colors"
            >
              <X className="w-4 h-4" /> Anuluj
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {categories && categories.length > 0 ? (
          categories.map((cat: any) => (
            <div key={cat._id || cat.key} className="flex items-center gap-3 p-3 rounded-2xl border border-slate-100 bg-slate-50 hover:bg-white transition-colors group">
              <GripVertical className="w-4 h-4 text-slate-300 shrink-0" />
              <div
                className="w-4 h-4 rounded-full shrink-0 border border-white shadow-sm"
                style={{ backgroundColor: cat.color || "#94a3b8" }}
              />
              {editingCategory && (editingCategory._id === cat._id || (editingCategory.key === cat.key && !cat._id)) ? (
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={editingCategory.label}
                    onChange={e => setEditingCategory(p => p ? { ...p, label: e.target.value } : p)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Nazwa"
                  />
                  <input
                    type="text"
                    value={editingCategory.description || ""}
                    onChange={e => setEditingCategory(p => p ? { ...p, description: e.target.value } : p)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Opis"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={editingCategory.color || "#3b82f6"}
                      onChange={e => setEditingCategory(p => p ? { ...p, color: e.target.value } : p)}
                      className="w-8 h-8 rounded-lg border border-slate-200 cursor-pointer"
                    />
                    <input
                      type="number"
                      value={editingCategory.order}
                      onChange={e => setEditingCategory(p => p ? { ...p, order: parseInt(e.target.value) || 1 } : p)}
                      className="w-16 px-2 py-1.5 rounded-xl border border-slate-200 bg-white text-sm outline-none"
                      placeholder="Kolejność"
                    />
                    <input
                      type="checkbox"
                      checked={editingCategory.isActive}
                      onChange={e => setEditingCategory(p => p ? { ...p, isActive: e.target.checked } : p)}
                      className="w-4 h-4 rounded"
                      title="Aktywna"
                    />
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center gap-3 min-w-0">
                  <span className="font-bold text-slate-800 text-sm">{cat.label}</span>
                  <span className="text-xs text-slate-400 font-mono bg-slate-100 px-2 py-0.5 rounded-lg">{cat.key}</span>
                  {cat.description && <span className="text-xs text-slate-500 truncate hidden sm:block">{cat.description}</span>}
                  {!cat.isActive && <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg font-semibold">Nieaktywna</span>}
                  {cat.isDefault && <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg font-semibold">Systemowa</span>}
                </div>
              )}
              <div className="flex items-center gap-1 shrink-0">
                {editingCategory?._id === cat._id || (editingCategory?.key === cat.key && !cat._id) ? (
                  <>
                    <button
                      onClick={() => editingCategory && handleSaveCategory(editingCategory)}
                      className="p-1.5 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 transition-colors"
                      title="Zapisz"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setEditingCategory(null)}
                      className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
                      title="Anuluj"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setEditingCategory({ ...cat })}
                      className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 bg-slate-100 text-slate-600 hover:bg-blue-100 hover:text-blue-700 transition-all"
                      title="Edytuj"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {!cat.isDefault && cat._id && (
                      <button
                        onClick={() => handleDeleteCategory(cat._id, cat.isDefault)}
                        className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 bg-slate-100 text-slate-600 hover:bg-red-100 hover:text-red-700 transition-all"
                        title="Usuń"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-slate-400">
            <Tag className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">Brak kategorii. Kliknij „Inicjalizuj domyślne" lub dodaj ręcznie.</p>
          </div>
        )}
      </div>
    </div>
  );
}
