import { Upload } from "lucide-react";

export default function ArticleFormMain({
  formData,
  setFormData,
  isUploading,
  handleFileUpload,
}: any) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-semibold mb-2">Tytuł artykułu</label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
          placeholder="Wprowadź chwytliwy tytuł..."
        />
      </div>

      <div>
        <label className="block text-sm font-semibold mb-2">
          Zajawka (Krótki opis)
        </label>
        <textarea
          value={formData.excerpt}
          onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
          className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none resize-none h-20"
          placeholder="Krótkie streszczenie widoczne na listach..."
        />
      </div>

      <div>
        <label className="block text-sm font-semibold mb-2">Treść artykułu</label>
        <textarea
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none resize-y min-h-[360px]"
          placeholder="Pełna treść artykułu..."
        />
      </div>

      <div>
        <label className="block text-sm font-semibold mb-2">
          Zdjęcie główne (URL lub wgraj)
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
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
                if (url) setFormData({ ...formData, imageUrl: url });
              }
            }}
          />
          <label
            htmlFor="article-image-upload"
            className={`bg-muted hover:bg-muted/80 text-foreground px-4 py-2 rounded-xl font-semibold cursor-pointer flex items-center gap-2 transition-colors ${
              isUploading ? "opacity-50 pointer-events-none" : ""
            }`}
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

      {formData.category === "bydgoszczanie" && (
        <div className="rounded-2xl border border-rose-200/60 bg-rose-50/60 p-4">
          <label className="block text-sm font-semibold mb-2">
            Imię i nazwisko / Pseudonim osoby (Bydgoszczanie)
          </label>
          <input
            type="text"
            value={formData.personName || ""}
            onChange={(e) => setFormData({ ...formData, personName: e.target.value })}
            className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
            placeholder="np. Pawbeats"
          />
        </div>
      )}

      {formData.category === "medyczna" && (
        <div className="rounded-2xl border border-teal-200/60 bg-teal-50/60 p-4 space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Źródło / Instytucja</label>
            <input
              type="text"
              value={formData.sourceName || ""}
              onChange={(e) => setFormData({ ...formData, sourceName: e.target.value })}
              className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
              placeholder="np. Uniwersytet Medyczny"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Link do źródła</label>
            <input
              type="text"
              value={formData.sourceUrl || ""}
              onChange={(e) => setFormData({ ...formData, sourceUrl: e.target.value })}
              className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none"
              placeholder="https://..."
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Cytat eksperta</label>
            <textarea
              value={formData.expertQuote || ""}
              onChange={(e) => setFormData({ ...formData, expertQuote: e.target.value })}
              className="w-full px-4 py-2 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none resize-none h-20"
              placeholder="Krótka wypowiedź eksperta..."
            />
          </div>
        </div>
      )}
    </div>
  );
}
