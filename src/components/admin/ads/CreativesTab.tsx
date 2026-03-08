import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Id } from "@/convex/_generated/dataModel";

export function CreativesTab() {
  const creatives = useQuery(api.ads.getCreatives) || [];
  const campaigns = useQuery(api.ads.getCampaigns) || [];
  const createCreative = useMutation(api.ads.createCreative);
  const deleteCreative = useMutation(api.ads.deleteCreative);
  
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    type: "banner",
    targetUrl: "",
    campaignId: "",
    isActive: true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCreative({
        name: formData.name,
        type: formData.type,
        targetUrl: formData.targetUrl,
        campaignId: (formData.campaignId && formData.campaignId !== "none")
          ? formData.campaignId as Id<"ad_campaigns">
          : undefined,
        isActive: formData.isActive
      });
      toast.success("Reklama dodana pomyślnie");
      setIsOpen(false);
      setFormData({ name: "", type: "banner", targetUrl: "", campaignId: "", isActive: true });
    } catch (error) {
      toast.error("Błąd podczas dodawania reklamy");
    }
  };

  const handleDelete = async (id: any) => {
    if (confirm("Czy na pewno chcesz usunąć tę reklamę?")) {
      await deleteCreative({ id });
      toast.success("Reklama usunięta");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Reklamy (Kreacje)</CardTitle>
          <CardDescription>Zarządzaj banerami, artykułami sponsorowanymi i innymi kreacjami.</CardDescription>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" /> Dodaj reklamę</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Dodaj nową reklamę</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Nazwa reklamy</Label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Typ</Label>
                <Select value={formData.type} onValueChange={v => setFormData({...formData, type: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="banner">Baner</SelectItem>
                    <SelectItem value="sponsored_article">Artykuł sponsorowany</SelectItem>
                    <SelectItem value="video">Wideo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>URL docelowy</Label>
                <Input type="url" value={formData.targetUrl} onChange={e => setFormData({...formData, targetUrl: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Kampania</Label>
                <Select value={formData.campaignId} onValueChange={v => setFormData({...formData, campaignId: v})}>
                  <SelectTrigger><SelectValue placeholder="Wybierz kampanię" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Brak kampanii</SelectItem>
                    {campaigns.map(c => (
                      <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">Zapisz reklamę</Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b">
              <tr>
                <th className="px-4 py-3">Nazwa / Podgląd</th>
                <th className="px-4 py-3">Typ</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Statystyki</th>
                <th className="px-4 py-3 text-right">Akcje</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {creatives.length > 0 ? creatives.map((c: any) => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-100 rounded flex items-center justify-center">
                      <ImageIcon className="w-4 h-4 text-slate-400" />
                    </div>
                    {c.name}
                  </td>
                  <td className="px-4 py-3">{c.type}</td>
                  <td className="px-4 py-3">
                    <Badge variant={c.isActive ? 'default' : 'secondary'}>{c.isActive ? 'Aktywna' : 'Nieaktywna'}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {c.views || 0} wyśw. / {c.clicks || 0} klik.
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(c._id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Brak kreacji reklamowych.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}