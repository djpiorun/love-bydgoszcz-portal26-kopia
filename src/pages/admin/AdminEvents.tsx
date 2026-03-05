import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Plus, Trash2, Edit, Save, ArrowLeft, Upload, Calendar as CalendarIcon, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Id } from "@/convex/_generated/dataModel";

export default function AdminEvents() {
  const events = useQuery(api.events.getAll);
  const createEvent = useMutation(api.events.create);
  const updateEvent = useMutation(api.events.update);
  const removeEvent = useMutation(api.events.remove);
  const generateUploadUrl = useMutation(api.events.generateUploadUrl);
  const getFileUrl = useMutation(api.events.getFileUrl);

  const [editingId, setEditingId] = useState<Id<"events"> | "new" | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "miasto" as any,
    imageUrl: "",
    location: "",
    startDate: new Date().toISOString().slice(0, 16),
    endDate: "",
    price: "",
    organizer: "",
    featured: false,
  });

  const filteredEvents = useMemo(() => {
    if (!events) return [];
    return events.filter(event => 
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      event.location.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [events, searchQuery]);

  const handleEdit = (event: any) => {
    setFormData({
      title: event.title,
      description: event.description,
      category: event.category,
      imageUrl: event.imageUrl || "",
      location: event.location,
      startDate: new Date(event.startDate).toISOString().slice(0, 16),
      endDate: event.endDate ? new Date(event.endDate).toISOString().slice(0, 16) : "",
      price: event.price || "",
      organizer: event.organizer || "",
      featured: event.featured || false,
    });
    setEditingId(event._id);
  };

  const handleCreateNew = () => {
    setFormData({
      title: "",
      description: "",
      category: "miasto",
      imageUrl: "",
      location: "",
      startDate: new Date().toISOString().slice(0, 16),
      endDate: "",
      price: "",
      organizer: "",
      featured: false,
    });
    setEditingId("new");
  };

  const validateForm = () => {
    if (!formData.title.trim()) return "Tytuł jest wymagany";
    if (!formData.description.trim()) return "Opis jest wymagany";
    if (!formData.location.trim()) return "Lokalizacja jest wymagana";
    if (!formData.startDate) return "Data rozpoczęcia jest wymagana";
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

    const eventData = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      imageUrl: formData.imageUrl,
      location: formData.location,
      startDate: new Date(formData.startDate).getTime(),
      endDate: formData.endDate ? new Date(formData.endDate).getTime() : undefined,
      price: formData.price,
      organizer: formData.organizer,
      featured: formData.featured,
    };

    try {
      if (editingId === "new") {
        await createEvent(eventData);
        toast.success("Wydarzenie zostało dodane");
      } else if (editingId) {
        await updateEvent({ id: editingId, ...eventData });
        toast.success("Wydarzenie zostało zaktualizowane");
      }
      setEditingId(null);
    } catch (error) {
      toast.error("Wystąpił błąd podczas zapisywania");
    }
  };

  const handleDelete = async (id: Id<"events">) => {
    if (confirm("Czy na pewno chcesz usunąć to wydarzenie?")) {
      await removeEvent({ id });
      toast.success("Wydarzenie usunięte");
    }
  };

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900">Wydarzenia</h1>
          <p className="text-slate-500 mt-1">Zarządzaj kalendarzem wydarzeń.</p>
        </div>
        {!editingId && (
          <button
            onClick={handleCreateNew}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors whitespace-nowrap"
          >
            <Plus className="w-5 h-5" />
            Nowe Wydarzenie
          </button>
        )}
      </div>

      {editingId ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6 pb-6 border-b border-slate-100">
            <h2 className="text-xl font-bold">{editingId === "new" ? "Dodawanie wydarzenia" : "Edycja wydarzenia"}</h2>
            <button onClick={() => setEditingId(null)} className="text-slate-500 hover:text-slate-900 flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" /> Wróć
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-2">Tytuł wydarzenia</label>
              <input
                type="text"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary/20 outline-none"
                placeholder="Wpisz tytuł..."
              />
            </div>
            
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-2">Opis</label>
              <textarea
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary/20 outline-none min-h-[120px]"
                placeholder="Opis wydarzenia..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Kategoria</label>
              <select
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value as any})}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary/20 outline-none"
              >
                <option value="miasto">Miasto</option>
                <option value="rozrywka">Rozrywka</option>
                <option value="kultura">Kultura</option>
                <option value="biznes">Biznes</option>
                <option value="gastronomia">Gastronomia</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Lokalizacja</label>
              <input
                type="text"
                value={formData.location}
                onChange={e => setFormData({...formData, location: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary/20 outline-none"
                placeholder="np. Hala Łuczniczka"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Data rozpoczęcia</label>
              <input
                type="datetime-local"
                value={formData.startDate}
                onChange={e => setFormData({...formData, startDate: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary/20 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Data zakończenia (opcjonalnie)</label>
              <input
                type="datetime-local"
                value={formData.endDate}
                onChange={e => setFormData({...formData, endDate: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary/20 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Cena (opcjonalnie)</label>
              <input
                type="text"
                value={formData.price}
                onChange={e => setFormData({...formData, price: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary/20 outline-none"
                placeholder="np. 50 zł, Bezpłatne"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Organizator (opcjonalnie)</label>
              <input
                type="text"
                value={formData.organizer}
                onChange={e => setFormData({...formData, organizer: e.target.value})}
                className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary/20 outline-none"
                placeholder="Nazwa organizatora"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-2">Zdjęcie (URL lub wgraj)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.imageUrl}
                  onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                  className="flex-1 px-4 py-2 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-primary/20 outline-none"
                  placeholder="https://..."
                />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  id="image-upload"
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
                  htmlFor="image-upload"
                  className={`bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl font-semibold cursor-pointer flex items-center gap-2 transition-colors ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
                >
                  <Upload className="w-4 h-4" /> Wgraj
                </label>
              </div>
              {formData.imageUrl && (
                <div className="mt-4 relative rounded-xl overflow-hidden h-48 bg-slate-100 border border-slate-200">
                  <img src={formData.imageUrl} alt="Podgląd" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            <div className="md:col-span-2 flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
              <input
                type="checkbox"
                id="featured"
                checked={formData.featured}
                onChange={e => setFormData({...formData, featured: e.target.checked})}
                className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary"
              />
              <label htmlFor="featured" className="text-sm font-semibold cursor-pointer">Wyróżnione wydarzenie (pokazuj na stronie głównej)</label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
            <button
              onClick={() => setEditingId(null)}
              className="px-6 py-2.5 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-colors"
            >
              Anuluj
            </button>
            <button
              onClick={handleSave}
              disabled={isUploading}
              className={`bg-primary text-primary-foreground px-8 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Save className="w-5 h-5" />
              Zapisz
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="Szukaj wydarzenia..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="flex-1 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none"
            />
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-sm border-b border-slate-200">
                  <th className="p-4 font-semibold">Wydarzenie</th>
                  <th className="p-4 font-semibold">Data</th>
                  <th className="p-4 font-semibold">Lokalizacja</th>
                  <th className="p-4 font-semibold">Kategoria</th>
                  <th className="p-4 font-semibold text-right">Akcje</th>
                </tr>
              </thead>
              <tbody>
                {!events ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="border-b border-slate-100">
                      <td className="p-4"><div className="h-5 bg-slate-100 rounded w-3/4 animate-pulse"></div></td>
                      <td className="p-4"><div className="h-5 bg-slate-100 rounded w-1/2 animate-pulse"></div></td>
                      <td className="p-4"><div className="h-5 bg-slate-100 rounded w-1/2 animate-pulse"></div></td>
                      <td className="p-4"><div className="h-5 bg-slate-100 rounded w-1/3 animate-pulse"></div></td>
                      <td className="p-4"><div className="h-8 bg-slate-100 rounded w-16 ml-auto animate-pulse"></div></td>
                    </tr>
                  ))
                ) : filteredEvents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500">
                      Brak wydarzeń spełniających kryteria.
                    </td>
                  </tr>
                ) : (
                  filteredEvents.map((event) => (
                    <tr key={event._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {event.imageUrl ? (
                            <img src={event.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
                              <CalendarIcon className="w-5 h-5 text-slate-400" />
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-slate-900 line-clamp-1">{event.title}</p>
                            {event.featured && <span className="text-[10px] font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">Wyróżnione</span>}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-slate-600">
                        {new Date(event.startDate).toLocaleDateString()} {new Date(event.startDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </td>
                      <td className="p-4 text-sm text-slate-600 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="line-clamp-1">{event.location}</span>
                      </td>
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 capitalize">
                          {event.category}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleEdit(event)}
                            className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                            title="Edytuj"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(event._id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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
      )}
    </div>
  );
}
