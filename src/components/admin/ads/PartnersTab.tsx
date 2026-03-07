import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2 } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export function PartnersTab() {
  const partners = useQuery(api.ads.getPartners) || [];
  const createPartner = useMutation(api.ads.createPartner);
  const deletePartner = useMutation(api.ads.deletePartner);
  
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    contactEmail: "",
    website: "",
    contactPhone: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPartner(formData);
      toast.success("Partner dodany");
      setIsOpen(false);
      setFormData({ name: "", contactEmail: "", website: "", contactPhone: "" });
    } catch (error) {
      toast.error("Błąd podczas dodawania partnera");
    }
  };

  const handleDelete = async (id: any) => {
    if (confirm("Czy na pewno chcesz usunąć tego partnera?")) {
      await deletePartner({ id });
      toast.success("Partner usunięty");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Partnerzy i Reklamodawcy</CardTitle>
          <CardDescription>Baza firm współpracujących i ich logotypy.</CardDescription>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" /> Dodaj partnera</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Dodaj nowego partnera</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Nazwa firmy / partnera</Label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Email kontaktowy</Label>
                <Input type="email" value={formData.contactEmail} onChange={e => setFormData({...formData, contactEmail: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Telefon kontaktowy</Label>
                <Input value={formData.contactPhone} onChange={e => setFormData({...formData, contactPhone: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Strona WWW</Label>
                <Input type="url" value={formData.website} onChange={e => setFormData({...formData, website: e.target.value})} />
              </div>
              <Button type="submit" className="w-full">Zapisz partnera</Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b">
              <tr>
                <th className="px-4 py-3">Partner</th>
                <th className="px-4 py-3">Kontakt</th>
                <th className="px-4 py-3">Strona WWW</th>
                <th className="px-4 py-3 text-right">Akcje</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {partners.length > 0 ? partners.map((p: any) => (
                <tr key={p._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-xs">
                      {p.name.charAt(0)}
                    </div>
                    {p.name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {p.contactEmail || '-'}
                    {p.contactPhone && <span className="block text-xs">{p.contactPhone}</span>}
                  </td>
                  <td className="px-4 py-3 text-blue-600 hover:underline">
                    {p.website ? <a href={p.website} target="_blank" rel="noreferrer">{p.website}</a> : '-'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(p._id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Brak partnerów w bazie.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
