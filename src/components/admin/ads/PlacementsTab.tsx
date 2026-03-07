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

export function PlacementsTab() {
  const placements = useQuery(api.ads.getPlacements) || [];
  const createPlacement = useMutation(api.ads.createPlacement);
  const deletePlacement = useMutation(api.ads.deletePlacement);
  
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    dimensions: "",
    maxAds: 1
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPlacement({
        name: formData.name,
        dimensions: formData.dimensions,
        maxAds: formData.maxAds
      });
      toast.success("Miejsce reklamowe dodane");
      setIsOpen(false);
      setFormData({ name: "", dimensions: "", maxAds: 1 });
    } catch (error) {
      toast.error("Błąd podczas dodawania miejsca");
    }
  };

  const handleDelete = async (id: any) => {
    if (confirm("Czy na pewno chcesz usunąć to miejsce?")) {
      await deletePlacement({ id });
      toast.success("Miejsce usunięte");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Miejsca reklamowe</CardTitle>
          <CardDescription>Zarządzaj strefami na stronie, gdzie wyświetlają się reklamy.</CardDescription>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" /> Dodaj miejsce</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Dodaj nowe miejsce reklamowe</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Nazwa miejsca (np. Banner Główny)</Label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Wymiary (np. 1140x200)</Label>
                <Input value={formData.dimensions} onChange={e => setFormData({...formData, dimensions: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Maksymalna liczba reklam w rotacji</Label>
                <Input type="number" min="1" value={formData.maxAds} onChange={e => setFormData({...formData, maxAds: parseInt(e.target.value)})} />
              </div>
              <Button type="submit" className="w-full">Zapisz miejsce</Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {placements.length > 0 ? placements.map((p: any) => (
            <Card key={p._id} className="bg-slate-50 border-slate-200">
              <CardHeader className="pb-2 flex flex-row justify-between items-start">
                <div>
                  <CardTitle className="text-base">{p.name}</CardTitle>
                  <CardDescription>Wymiary: {p.dimensions || 'Brak'}</CardDescription>
                </div>
                <Button variant="ghost" size="icon" onClick={() => handleDelete(p._id)} className="h-8 w-8 -mt-2 -mr-2">
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Max reklam w rotacji:</span>
                  <span className="font-medium">{p.maxAds || 1}</span>
                </div>
              </CardContent>
            </Card>
          )) : (
            <div className="col-span-full text-center py-8 text-muted-foreground">
              Brak zdefiniowanych miejsc reklamowych.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
