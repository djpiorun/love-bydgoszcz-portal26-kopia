import { Save, Globe, Mail, Phone, MapPin, Facebook, Instagram, Youtube, Twitter, RefreshCw, Database, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect } from "react";
import CategorySettingsSection from "@/components/admin/CategorySettingsSection";

export default function AdminSettings() {
  const settings = useQuery(api.settings.get);
  const saveSettings = useMutation(api.settings.save);
  const gtfsMetadata = useQuery(api.gtfs.getMetadata);
  const updateGtfs = useAction(api.gtfsActions.updateGtfsData);

  const [isUpdatingGtfs, setIsUpdatingGtfs] = useState(false);

  const [formData, setFormData] = useState({
    portalName: "Love Bydgoszcz",
    seoDescription: "Twój codzienny przewodnik po Bydgoszczy. Odkrywaj z nami najlepsze miejsca, wydarzenia i historie z życia miasta.",
    contactEmail: "redakcja@lovebydgoszcz.pl",
    contactPhone: "+48 123 456 789",
    contactAddress: "ul. Długa 12, 85-034 Bydgoszcz",
    facebookUrl: "https://facebook.com/lovebydgoszcz",
    instagramUrl: "https://instagram.com/lovebydgoszcz",
    youtubeUrl: "https://youtube.com/lovebydgoszcz",
    twitterUrl: "https://twitter.com/lovebydgoszcz",
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        portalName: settings.portalName || "",
        seoDescription: settings.seoDescription || "",
        contactEmail: settings.contactEmail || "",
        contactPhone: settings.contactPhone || "",
        contactAddress: settings.contactAddress || "",
        facebookUrl: settings.facebookUrl || "",
        instagramUrl: settings.instagramUrl || "",
        youtubeUrl: settings.youtubeUrl || "",
        twitterUrl: settings.twitterUrl || "",
      });
    }
  }, [settings]);

  const handleGtfsUpdate = async () => {
    setIsUpdatingGtfs(true);
    toast.info("Rozpoczęto aktualizację danych GTFS. Może to potrwać kilka minut...");
    try {
      await updateGtfs({});
      toast.success("Dane GTFS zostały zaktualizowane pomyślnie!");
    } catch (error: any) {
      toast.error(`Błąd aktualizacji GTFS: ${error?.message || "Nieznany błąd"}`);
    } finally {
      setIsUpdatingGtfs(false);
    }
  };

  const handleSave = async () => {
    const errors: string[] = [];
    if (!formData.portalName.trim()) errors.push("Nazwa portalu jest wymagana");
    if (formData.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.contactEmail)) {
      errors.push("Niepoprawny format adresu email");
    }
    const urlFields = [
      { key: 'facebookUrl', label: 'Facebook' },
      { key: 'instagramUrl', label: 'Instagram' },
      { key: 'youtubeUrl', label: 'YouTube' },
      { key: 'twitterUrl', label: 'Twitter' }
    ];
    urlFields.forEach(field => {
      const url = formData[field.key as keyof typeof formData];
      if (url && !/^https?:\/\/.*/.test(url)) {
        errors.push(`Niepoprawny format URL dla ${field.label} (musi zaczynać się od http:// lub https://)`);
      }
    });
    if (errors.length > 0) {
      errors.forEach(err => toast.error(err));
      return;
    }
    try {
      await saveSettings(formData);
      toast.success("Ustawienia zostały zapisane");
    } catch (error) {
      toast.error("Wystąpił błąd podczas zapisywania ustawień");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900">Ustawienia</h1>
        <p className="text-slate-500 mt-1">Globalna konfiguracja portalu.</p>
      </div>

      <div className="space-y-8">
        {/* Informacje podstawowe */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" />
            Informacje o portalu
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-2">Nazwa portalu</label>
              <input type="text" name="portalName" value={formData.portalName} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-2">Opis (SEO)</label>
              <textarea name="seoDescription" value={formData.seoDescription} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none min-h-[80px]" />
            </div>
          </div>
        </div>

        {/* Kontakt */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Mail className="w-5 h-5 text-primary" />
            Dane kontaktowe
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-2"><Mail className="w-4 h-4 text-slate-400"/> Email redakcji</label>
              <input type="email" name="contactEmail" value={formData.contactEmail} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-2"><Phone className="w-4 h-4 text-slate-400"/> Telefon</label>
              <input type="text" name="contactPhone" value={formData.contactPhone} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold mb-2 flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400"/> Adres redakcji</label>
              <input type="text" name="contactAddress" value={formData.contactAddress} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none" />
            </div>
          </div>
        </div>

        {/* Social Media */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Facebook className="w-5 h-5 text-primary" />
            Media Społecznościowe
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-2"><Facebook className="w-4 h-4 text-blue-600"/> Facebook URL</label>
              <input type="text" name="facebookUrl" value={formData.facebookUrl} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-2"><Instagram className="w-4 h-4 text-pink-600"/> Instagram URL</label>
              <input type="text" name="instagramUrl" value={formData.instagramUrl} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-2"><Youtube className="w-4 h-4 text-red-600"/> YouTube URL</label>
              <input type="text" name="youtubeUrl" value={formData.youtubeUrl} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2 flex items-center gap-2"><Twitter className="w-4 h-4 text-sky-500"/> Twitter (X) URL</label>
              <input type="text" name="twitterUrl" value={formData.twitterUrl} onChange={handleChange} className="w-full px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-primary/20 outline-none" />
            </div>
          </div>
        </div>

        {/* Kategorie artykułów - wydzielony komponent */}
        <CategorySettingsSection />

        {/* GTFS Management */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Database className="w-5 h-5 text-primary" />
            Rozkład Jazdy MZK – Zarządzanie GTFS
          </h2>
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex-shrink-0">
                {gtfsMetadata?.last_update ? (
                  <CheckCircle className="w-6 h-6 text-green-500" />
                ) : (
                  <AlertCircle className="w-6 h-6 text-amber-500" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-slate-800">Status danych GTFS</p>
                {gtfsMetadata?.last_update ? (
                  <p className="text-sm text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Ostatnia aktualizacja: {new Date(gtfsMetadata.last_update).toLocaleString("pl-PL")}
                  </p>
                ) : (
                  <p className="text-sm text-amber-600">Brak danych – wymagana aktualizacja</p>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
              <p className="text-sm text-blue-700 font-medium mb-1">Automatyczna aktualizacja</p>
              <p className="text-sm text-blue-600">Dane GTFS są automatycznie aktualizowane codziennie o godzinie 05:30. Możesz też uruchomić aktualizację ręcznie poniżej.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
              <button
                onClick={handleGtfsUpdate}
                disabled={isUpdatingGtfs}
                className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-blue-200"
              >
                <RefreshCw className={`w-5 h-5 ${isUpdatingGtfs ? "animate-spin" : ""}`} />
                {isUpdatingGtfs ? "Aktualizowanie..." : "Aktualizuj dane GTFS teraz"}
              </button>
              {isUpdatingGtfs && (
                <p className="text-sm text-slate-500 italic">Pobieranie i przetwarzanie danych może potrwać kilka minut...</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20 w-full sm:w-auto justify-center"
          >
            <Save className="w-5 h-5" />
            Zapisz ustawienia
          </button>
        </div>
      </div>
    </div>
  );
}