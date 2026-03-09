import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ArrowRight, ArrowLeft } from "lucide-react";

export default function ObituaryForm({ onSuccess }: { onSuccess: () => void }) {
  const submitObituary = useMutation(api.obituaries.submitObituary);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  const [formData, setFormData] = useState({
    type: "nekrolog" as "nekrolog" | "wspomnienie" | "pozegnanie",
    firstName: "",
    lastName: "",
    birthDate: "",
    deathDate: "",
    city: "",
    profession: "",
    shortDescription: "",
    title: "",
    content: "",
    funeralDate: "",
    funeralTime: "",
    funeralPlace: "",
    cemeteryPlace: "",
    submitterName: "",
    submitterEmail: "",
    submitterPhone: "",
    submitterRelation: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await submitObituary(formData);
      toast.success("Wpis został dodany i oczekuje na moderację.");
      onSuccess();
    } catch (error) {
      toast.error("Wystąpił błąd podczas dodawania wpisu.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 1) {
    return (
      <div className="space-y-8 text-slate-200 font-sans py-6 px-2">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-2 rounded-full bg-slate-900/50 border border-amber-500/20 mb-4 shadow-[0_0_20px_rgba(245,158,11,0.1)]">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
              <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></div>
            </div>
          </div>
          <h3 className="text-2xl font-serif font-bold uppercase tracking-widest text-amber-500 mb-3">Wybierz rodzaj wpisu</h3>
          <p className="text-slate-400 text-sm max-w-md mx-auto">Wybierz odpowiedni format publikacji, aby przejść do dedykowanego formularza.</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { id: "nekrolog", title: "Nekrolog", desc: "Tradycyjne zawiadomienie o śmierci i pogrzebie." },
            { id: "wspomnienie", title: "Wspomnienie", desc: "Dłuższy tekst wspominający osobę zmarłą." },
            { id: "pozegnanie", title: "Pożegnanie", desc: "Krótkie pożegnanie i kondolencje." }
          ].map((type) => (
            <label key={type.id} className={`cursor-pointer border rounded-none p-8 text-center transition-all duration-500 flex flex-col items-center justify-center gap-4 relative overflow-hidden ${formData.type === type.id ? 'border-amber-500 bg-amber-500/10 text-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.15)] scale-105 z-10' : 'border-slate-700 hover:border-amber-500/50 text-slate-400 hover:text-slate-200 bg-slate-900/50 hover:bg-slate-800/80'}`}>
              {formData.type === type.id && (
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>
              )}
              <input type="radio" name="type" value={type.id} checked={formData.type === type.id} onChange={(e) => setFormData({ ...formData, type: e.target.value as any })} className="sr-only" />
              <span className="capitalize font-bold tracking-widest text-xl font-serif">{type.title}</span>
              <span className="text-sm opacity-80 font-sans leading-relaxed">{type.desc}</span>
            </label>
          ))}
        </div>

        <div className="pt-10 flex justify-end border-t border-slate-800/80 mt-8">
          <Button type="button" onClick={() => setStep(2)} className="bg-amber-500/20 text-amber-500 hover:bg-amber-500/30 hover:text-amber-400 rounded-none font-bold uppercase tracking-widest border border-amber-500/50 transition-all px-8 py-6 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
            Przejdź dalej <ArrowRight className="w-5 h-5 ml-3" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-10 text-slate-200 font-sans py-4 px-2">
      <div className="flex items-center justify-between border-b border-amber-500/20 pb-6 mb-8 bg-slate-900/30 p-4 rounded-sm">
        <Button type="button" onClick={() => setStep(1)} variant="ghost" className="text-amber-500 hover:bg-amber-500/10 hover:text-amber-400 rounded-none font-bold uppercase tracking-widest text-xs">
          <ArrowLeft className="w-4 h-4 mr-2" /> Wróć
        </Button>
        <div className="text-right">
          <span className="text-xs text-slate-500 uppercase tracking-widest block mb-1">Wybrany format</span>
          <h3 className="text-xl font-serif font-bold uppercase tracking-widest text-amber-400">{formData.type}</h3>
        </div>
      </div>

      <div className="space-y-6 bg-slate-900/40 p-6 border border-slate-800 relative">
        <div className="absolute top-0 left-0 w-1 h-full bg-amber-500/50"></div>
        <h3 className="text-lg font-serif font-bold uppercase tracking-widest text-amber-400 flex items-center gap-3">
          <span className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-xs">1</span>
          Dane osoby zmarłej
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Imię *</Label>
            <Input required value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none placeholder:text-slate-600 h-12" placeholder="Wpisz imię..." />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Nazwisko *</Label>
            <Input required value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none placeholder:text-slate-600 h-12" placeholder="Wpisz nazwisko..." />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Data urodzenia</Label>
            <Input type="date" value={formData.birthDate} onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none h-12 [color-scheme:dark]" />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Data śmierci</Label>
            <Input type="date" value={formData.deathDate} onChange={(e) => setFormData({ ...formData, deathDate: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none h-12 [color-scheme:dark]" />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Miejscowość</Label>
            <Input value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none placeholder:text-slate-600 h-12" placeholder="Np. Bydgoszcz" />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Zawód (opcjonalnie)</Label>
            <Input value={formData.profession} onChange={(e) => setFormData({ ...formData, profession: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none placeholder:text-slate-600 h-12" placeholder="Np. Nauczyciel" />
          </div>
        </div>
      </div>

      <div className="space-y-6 bg-slate-900/40 p-6 border border-slate-800 relative">
        <div className="absolute top-0 left-0 w-1 h-full bg-amber-500/50"></div>
        <h3 className="text-lg font-serif font-bold uppercase tracking-widest text-amber-400 flex items-center gap-3">
          <span className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-xs">2</span>
          Treść wpisu
        </h3>
        <div className="space-y-6 pt-4">
        {formData.type !== "nekrolog" && (
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Tytuł wpisu</Label>
            <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none placeholder:text-slate-600 h-12" placeholder="Np. Ostatnie pożegnanie..." />
          </div>
        )}
        <div className="space-y-2">
          <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Krótki opis (widoczny na liście)</Label>
          <Textarea value={formData.shortDescription} onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })} rows={2} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none resize-none placeholder:text-slate-600" placeholder="Krótkie zdanie wprowadzające..." />
        </div>
        <div className="space-y-2">
          <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Główna treść *</Label>
          <Textarea required value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} rows={8} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none resize-none placeholder:text-slate-600 font-serif text-lg leading-relaxed" placeholder="Wpisz pełną treść..." />
        </div>
        </div>
      </div>

      {formData.type === "nekrolog" && (
        <div className="space-y-6 bg-slate-900/40 p-6 border border-slate-800 relative">
          <div className="absolute top-0 left-0 w-1 h-full bg-amber-500/50"></div>
          <h3 className="text-lg font-serif font-bold uppercase tracking-widest text-amber-400 flex items-center gap-3">
            <span className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-xs">3</span>
            Informacje o pogrzebie
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
            <div className="space-y-2">
              <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Data ceremonii</Label>
              <Input type="date" value={formData.funeralDate} onChange={(e) => setFormData({ ...formData, funeralDate: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none h-12 [color-scheme:dark]" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Godzina</Label>
              <Input type="time" value={formData.funeralTime} onChange={(e) => setFormData({ ...formData, funeralTime: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none h-12 [color-scheme:dark]" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Miejsce mszy / ceremonii</Label>
              <Input value={formData.funeralPlace} onChange={(e) => setFormData({ ...formData, funeralPlace: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none placeholder:text-slate-600 h-12" placeholder="Np. Kościół pw. Św. Trójcy" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Miejsce pochówku</Label>
              <Input value={formData.cemeteryPlace} onChange={(e) => setFormData({ ...formData, cemeteryPlace: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none placeholder:text-slate-600 h-12" placeholder="Np. Cmentarz Komunalny" />
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6 bg-slate-900/40 p-6 border border-slate-800 relative">
        <div className="absolute top-0 left-0 w-1 h-full bg-amber-500/50"></div>
        <h3 className="text-lg font-serif font-bold uppercase tracking-widest text-amber-400 flex items-center gap-3">
          <span className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-xs">{formData.type === "nekrolog" ? "4" : "3"}</span>
          Dane osoby zgłaszającej
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Imię i nazwisko *</Label>
            <Input required value={formData.submitterName} onChange={(e) => setFormData({ ...formData, submitterName: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none placeholder:text-slate-600 h-12" placeholder="Twoje dane..." />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">E-mail *</Label>
            <Input type="email" required value={formData.submitterEmail} onChange={(e) => setFormData({ ...formData, submitterEmail: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none placeholder:text-slate-600 h-12" placeholder="adres@email.com" />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Telefon</Label>
            <Input type="tel" value={formData.submitterPhone} onChange={(e) => setFormData({ ...formData, submitterPhone: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none placeholder:text-slate-600 h-12" placeholder="+48..." />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold text-xs uppercase tracking-wider">Relacja do osoby zmarłej</Label>
            <Input value={formData.submitterRelation} onChange={(e) => setFormData({ ...formData, submitterRelation: e.target.value })} className="bg-slate-950/50 border border-slate-700 focus:border-amber-500 text-slate-200 rounded-none placeholder:text-slate-600 h-12" placeholder="Np. Rodzina, Przyjaciele" />
          </div>
        </div>
      </div>

      <div className="pt-8 flex justify-end gap-4 border-t border-slate-800/80 mt-8">
        <Button type="button" variant="outline" onClick={onSuccess} className="border border-slate-700 text-slate-400 hover:border-amber-500/50 hover:text-amber-400 bg-slate-900/50 rounded-none font-bold uppercase tracking-widest px-8 py-6">Anuluj</Button>
        <Button type="submit" disabled={isSubmitting} className="bg-amber-500/20 text-amber-500 hover:bg-amber-500/30 hover:text-amber-400 rounded-none font-bold uppercase tracking-widest border border-amber-500/50 transition-all px-8 py-6 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
          {isSubmitting ? "Wysyłanie..." : "Wyślij do moderacji"}
        </Button>
      </div>
    </form>
  );
}