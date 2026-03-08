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
      <div className="space-y-8 text-slate-200 font-sans py-4">
        <div className="text-center mb-8">
          <h3 className="text-xl font-serif font-bold uppercase tracking-widest text-amber-500 mb-2">Wybierz rodzaj wpisu</h3>
          <p className="text-slate-400 text-sm">Wybierz odpowiedni format, aby przejść do formularza.</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { id: "nekrolog", title: "Nekrolog", desc: "Tradycyjne zawiadomienie o śmierci i pogrzebie." },
            { id: "wspomnienie", title: "Wspomnienie", desc: "Dłuższy tekst wspominający osobę zmarłą." },
            { id: "pozegnanie", title: "Pożegnanie", desc: "Krótkie pożegnanie i kondolencje." }
          ].map((type) => (
            <label key={type.id} className={`cursor-pointer border rounded-none p-6 text-center transition-all duration-300 flex flex-col items-center justify-center gap-3 ${formData.type === type.id ? 'border-amber-500 bg-amber-500/10 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.1)]' : 'border-slate-700 hover:border-amber-500/50 text-slate-400 hover:text-slate-200 bg-slate-900/50'}`}>
              <input type="radio" name="type" value={type.id} checked={formData.type === type.id} onChange={(e) => setFormData({ ...formData, type: e.target.value as any })} className="sr-only" />
              <span className="capitalize font-bold tracking-widest text-lg font-serif">{type.title}</span>
              <span className="text-xs opacity-70 font-sans">{type.desc}</span>
            </label>
          ))}
        </div>

        <div className="pt-8 flex justify-end border-t border-slate-800">
          <Button type="button" onClick={() => setStep(2)} className="bg-amber-500/20 text-amber-500 hover:bg-amber-500/30 hover:text-amber-400 rounded-none font-bold uppercase tracking-widest border border-amber-500/50 transition-all">
            Dalej <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 text-slate-200 font-sans py-4">
      <div className="flex items-center justify-between border-b border-amber-500/20 pb-4 mb-6">
        <Button type="button" onClick={() => setStep(1)} variant="ghost" className="text-amber-500 hover:bg-amber-500/10 hover:text-amber-400 rounded-none font-bold uppercase tracking-widest">
          <ArrowLeft className="w-4 h-4 mr-2" /> Wróć do wyboru typu
        </Button>
        <h3 className="text-xl font-serif font-bold uppercase tracking-widest text-amber-500">Formularz {formData.type}</h3>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-serif font-bold uppercase tracking-widest border-b border-amber-500/20 pb-2 text-amber-400">1. Dane osoby</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold">Imię *</Label>
            <Input required value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none placeholder:text-slate-500" />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold">Nazwisko *</Label>
            <Input required value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none placeholder:text-slate-500" />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold">Data urodzenia</Label>
            <Input type="date" value={formData.birthDate} onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none" />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold">Data śmierci</Label>
            <Input type="date" value={formData.deathDate} onChange={(e) => setFormData({ ...formData, deathDate: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none" />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold">Miejscowość</Label>
            <Input value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none placeholder:text-slate-500" />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold">Zawód (opcjonalnie)</Label>
            <Input value={formData.profession} onChange={(e) => setFormData({ ...formData, profession: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none placeholder:text-slate-500" />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-serif font-bold uppercase tracking-widest border-b border-amber-500/20 pb-2 text-amber-400">2. Treść wpisu</h3>
        {formData.type !== "nekrolog" && (
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold">Tytuł wpisu</Label>
            <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none placeholder:text-slate-500" />
          </div>
        )}
        <div className="space-y-2">
          <Label className="text-slate-300 font-bold">Krótki opis (do listy)</Label>
          <Textarea value={formData.shortDescription} onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })} rows={2} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none resize-none placeholder:text-slate-500" />
        </div>
        <div className="space-y-2">
          <Label className="text-slate-300 font-bold">Główna treść *</Label>
          <Textarea required value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} rows={6} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none resize-none placeholder:text-slate-500" />
        </div>
      </div>

      {formData.type === "nekrolog" && (
        <div className="space-y-4">
          <h3 className="text-lg font-serif font-bold uppercase tracking-widest border-b border-amber-500/20 pb-2 text-amber-400">3. Informacje o pogrzebie</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-slate-300 font-bold">Data</Label>
              <Input type="date" value={formData.funeralDate} onChange={(e) => setFormData({ ...formData, funeralDate: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300 font-bold">Godzina</Label>
              <Input type="time" value={formData.funeralTime} onChange={(e) => setFormData({ ...formData, funeralTime: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300 font-bold">Miejsce ceremonii</Label>
              <Input value={formData.funeralPlace} onChange={(e) => setFormData({ ...formData, funeralPlace: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none placeholder:text-slate-500" />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300 font-bold">Miejsce pochówku</Label>
              <Input value={formData.cemeteryPlace} onChange={(e) => setFormData({ ...formData, cemeteryPlace: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none placeholder:text-slate-500" />
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-lg font-serif font-bold uppercase tracking-widest border-b border-amber-500/20 pb-2 text-amber-400">4. Dane osoby zgłaszającej</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold">Imię i nazwisko *</Label>
            <Input required value={formData.submitterName} onChange={(e) => setFormData({ ...formData, submitterName: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none placeholder:text-slate-500" />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold">E-mail *</Label>
            <Input type="email" required value={formData.submitterEmail} onChange={(e) => setFormData({ ...formData, submitterEmail: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none placeholder:text-slate-500" />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold">Telefon</Label>
            <Input type="tel" value={formData.submitterPhone} onChange={(e) => setFormData({ ...formData, submitterPhone: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none placeholder:text-slate-500" />
          </div>
          <div className="space-y-2">
            <Label className="text-slate-300 font-bold">Relacja do osoby zmarłej</Label>
            <Input value={formData.submitterRelation} onChange={(e) => setFormData({ ...formData, submitterRelation: e.target.value })} className="bg-slate-800 border border-amber-500/30 text-slate-200 focus:border-amber-500 rounded-none placeholder:text-slate-500" />
          </div>
        </div>
      </div>

      <div className="pt-6 flex justify-end gap-4 border-t border-slate-800">
        <Button type="button" variant="outline" onClick={onSuccess} className="border border-slate-700 text-slate-400 hover:border-amber-500/50 hover:text-amber-400 bg-slate-900/50 rounded-none font-bold uppercase tracking-widest">Anuluj</Button>
        <Button type="submit" disabled={isSubmitting} className="bg-amber-500/20 text-amber-500 hover:bg-amber-500/30 hover:text-amber-400 rounded-none font-bold uppercase tracking-widest border border-amber-500/50 transition-all">
          {isSubmitting ? "Wysyłanie..." : "Wyślij do moderacji"}
        </Button>
      </div>
    </form>
  );
}