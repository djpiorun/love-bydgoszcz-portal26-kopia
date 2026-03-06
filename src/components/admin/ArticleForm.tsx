import { Upload, Save, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export const CATEGORIES = [
  { value: "miasto", label: "Miasto" },
  { value: "rozrywka", label: "Rozrywka" },
  { value: "kultura", label: "Kultura" },
  { value: "biznes", label: "Biznes" },
  { value: "gastronomia", label: "Gastronomia" },
  { value: "bydgoszczanie", label: "Bydgoszczanie" },
];

export default function ArticleForm({
  formData,
  setFormData,
  isUploading,
  handleFileUpload,
  handleSave,
  setEditingId,
  editingId
}: any) {
  const validateForm = () => {
    if (!formData.title?.trim()) return "Tytuł jest wymagany";
    if (!formData.excerpt?.trim()) return "Zajawka jest wymagana";
    if (!formData.content?.trim()) return "Treść jest wymagana";
    if (!formData.category) return "Kategoria jest wymagana";
    if (!formData.author?.trim()) return "Autor jest wymagany";
    if (!formData.publishedAt) return "Data publikacji jest wymagana";
    return null;
  };

  const onSaveClick = () => {
    const error = validateForm();
    if (error) {
      toast.error(error);
      return;
    }
    handleSave();
  };

  return (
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

        {formData.category === "bydgoszczanie" && (
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold mb-2">Imię i nazwisko / Pseudonim osoby (tylko dla Bydgoszczanie)</label>
            <input
              type="text"
              value={formData.personName || ""}
              onChange={e => setFormData({...formData, personName: e.target.value})}
              className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
              placeholder="np. Pawbeats"
            />
          </div>
        )}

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
          onClick={onSaveClick}
          disabled={isUploading}
          className={`bg-primary text-primary-foreground px-8 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Save className="w-5 h-5" />
          Zapisz artykuł
        </button>
      </div>
    </div>
  );
}
