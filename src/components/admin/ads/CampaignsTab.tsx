import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Trash2 } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export function CampaignsTab() {
  const campaigns = useQuery(api.ads.getCampaigns) || [];
  const partners = useQuery(api.ads.getPartners) || [];
  const createCampaign = useMutation(api.ads.createCampaign);
  const deleteCampaign = useMutation(api.ads.deleteCampaign);
  
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    partnerId: "",
    startDate: "",
    endDate: "",
    budget: "",
    status: "planned" as any
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCampaign({
        name: formData.name,
        partnerId: formData.partnerId || undefined,
        startDate: new Date(formData.startDate).getTime(),
        endDate: new Date(formData.endDate).getTime(),
        budget: formData.budget ? parseFloat(formData.budget) : undefined,
        status: formData.status
      });
      toast.success("Kampania dodana pomyślnie");
      setIsOpen(false);
      setFormData({ name: "", partnerId: "", startDate: "", endDate: "", budget: "", status: "planned" });
    } catch (error) {
      toast.error("Błąd podczas dodawania kampanii");
    }
  };

  const handleDelete = async (id: any) => {
    if (confirm("Czy na pewno chcesz usunąć tę kampanię?")) {
      await deleteCampaign({ id });
      toast.success("Kampania usunięta");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Kampanie reklamowe</CardTitle>
          <CardDescription>Zarządzaj aktywnymi i zaplanowanymi kampaniami.</CardDescription>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" /> Nowa kampania</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Dodaj nową kampanię</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Nazwa kampanii</Label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Partner</Label>
                <Select value={formData.partnerId} onValueChange={v => setFormData({...formData, partnerId: v})}>
                  <SelectTrigger><SelectValue placeholder="Wybierz partnera" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Brak partnera</SelectItem>
                    {partners.map(p => (
                      <SelectItem key={p._id} value={p._id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Data rozpoczęcia</Label>
                  <Input type="date" required value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Data zakończenia</Label>
                  <Input type="date" required value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Budżet (zł)</Label>
                  <Input type="number" value={formData.budget} onChange={e => setFormData({...formData, budget: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={formData.status} onValueChange={v => setFormData({...formData, status: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="planned">Zaplanowana</SelectItem>
                      <SelectItem value="active">Aktywna</SelectItem>
                      <SelectItem value="paused">Wstrzymana</SelectItem>
                      <SelectItem value="finished">Zakończona</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button type="submit" className="w-full">Zapisz kampanię</Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Szukaj kampanii..." className="pl-8" />
          </div>
        </div>
        <div className="rounded-md border">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b">
              <tr>
                <th className="px-4 py-3">Nazwa kampanii</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Data emisji</th>
                <th className="px-4 py-3">Budżet</th>
                <th className="px-4 py-3 text-right">Akcje</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {campaigns.length > 0 ? campaigns.map((c: any) => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3">
                    <Badge variant={c.status === 'active' ? 'default' : 'secondary'}>{c.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(c.startDate).toLocaleDateString()} - {new Date(c.endDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">{c.budget ? `${c.budget} zł` : '-'}</td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(c._id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Brak kampanii. Dodaj pierwszą kampanię.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
