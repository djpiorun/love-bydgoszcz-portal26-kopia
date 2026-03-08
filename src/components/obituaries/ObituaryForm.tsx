import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function ObituaryForm({ onSuccess }: { onSuccess: () => void }) {
  const submitObituary = useMutation(api.obituaries.submitObituary);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold border-b pb-2">1. Typ wpisu</h3>
        <div className="grid grid-cols-3 gap-4">
          {["nekrolog", "wspomnienie", "pozegnanie"].map((type) => (
            <label key={type} className={`cursor-pointer border rounded-xl p-4 text-center transition-all ${formData.type === type ? 'border-primary bg-primary/5 ring-1 ring-primary' : 'hover:bg-slate-50'}`}>
              <input type="radio" name="type" value={type} checked={formData.type === type} onChange={(e) => setFormData({ ...formData, type: e.target.value as any })} className="sr-only" />
              <span className="capitalize font-medium">{type}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold border-b pb-2">2. Dane osoby</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Imię *</Label>
            <Input required value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Nazwisko *</Label>
            <Input required value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Data urodzenia</Label>
            <Input type="date" value={formData.birthDate} onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Data śmierci</Label>
            <Input type="date" value={formData.deathDate} onChange={(e) => setFormData({ ...formData, deathDate: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Miejscowość</Label>
            <Input value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Zawód (opcjonalnie)</Label>
            <Input value={formData.profession} onChange={(e) => setFormData({ ...formData, profession: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold border-b pb-2">3. Treść wpisu</h3>
        {formData.type !== "nekrolog" && (
          <div className="space-y-2">
            <Label>Tytuł wpisu</Label>
            <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
          </div>
        )}
        <div className="space-y-2">
          <Label>Krótki opis (do listy)</Label>
          <Textarea value={formData.shortDescription} onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })} rows={2} />
        </div>
        <div className="space-y-2">
          <Label>Główna treść *</Label>
          <Textarea required value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} rows={6} />
        </div>
      </div>

      {formData.type === "nekrolog" && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold border-b pb-2">4. Informacje o pogrzebie</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Data</Label>
              <Input type="date" value={formData.funeralDate} onChange={(e) => setFormData({ ...formData, funeralDate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Godzina</Label>
              <Input type="time" value={formData.funeralTime} onChange={(e) => setFormData({ ...formData, funeralTime: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Miejsce ceremonii</Label>
              <Input value={formData.funeralPlace} onChange={(e) => setFormData({ ...formData, funeralPlace: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Miejsce pochówku</Label>
              <Input value={formData.cemeteryPlace} onChange={(e) => setFormData({ ...formData, cemeteryPlace: e.target.value })} />
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-lg font-semibold border-b pb-2">5. Dane osoby zgłaszającej</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Imię i nazwisko *</Label>
            <Input required value={formData.submitterName} onChange={(e) => setFormData({ ...formData, submitterName: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>E-mail *</Label>
            <Input type="email" required value={formData.submitterEmail} onChange={(e) => setFormData({ ...formData, submitterEmail: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Telefon</Label>
            <Input type="tel" value={formData.submitterPhone} onChange={(e) => setFormData({ ...formData, submitterPhone: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Relacja do osoby zmarłej</Label>
            <Input value={formData.submitterRelation} onChange={(e) => setFormData({ ...formData, submitterRelation: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="pt-4 flex justify-end gap-4">
        <Button type="button" variant="outline" onClick={onSuccess}>Anuluj</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Wysyłanie..." : "Wyślij do moderacji"}
        </Button>
      </div>
    </form>
  );
}
