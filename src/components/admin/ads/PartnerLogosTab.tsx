import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { toast } from "sonner";
import { Image as ImageIcon } from "lucide-react";

export function PartnerLogosTab() {
  const partners = useQuery(api.ads.getPartners) || [];
  const updatePartner = useMutation(api.ads.updatePartner);

  const handleToggleVisibility = async (id: any, currentStatus: boolean) => {
    try {
      await updatePartner({ id, showInSlider: !currentStatus });
      toast.success(currentStatus ? "Ukryto logotyp" : "Pokazano logotyp");
    } catch (error) {
      toast.error("Błąd podczas aktualizacji");
    }
  };

  const handleOrderChange = async (id: any, order: number) => {
    try {
      await updatePartner({ id, sliderOrder: order });
      toast.success("Zaktualizowano kolejność");
    } catch (error) {
      toast.error("Błąd podczas aktualizacji");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Logotypy partnerów</CardTitle>
        <CardDescription>Zarządzaj logotypami wyświetlanymi w portalu (np. w stopce, sliderze).</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b">
              <tr>
                <th className="px-4 py-3">Partner</th>
                <th className="px-4 py-3">Logotyp</th>
                <th className="px-4 py-3 text-center">Widoczny w sliderze</th>
                <th className="px-4 py-3 w-32">Kolejność</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {partners.length > 0 ? partners.map((p: any) => (
                <tr key={p._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3">
                    {p.logoUrl ? (
                      <img src={p.logoUrl} alt={p.name} className="h-8 object-contain" />
                    ) : (
                      <div className="flex items-center gap-2 text-muted-foreground text-xs">
                        <ImageIcon className="w-4 h-4" /> Brak logo
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Switch 
                      checked={p.showInSlider || false} 
                      onCheckedChange={() => handleToggleVisibility(p._id, p.showInSlider || false)} 
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Input 
                      type="number" 
                      value={p.sliderOrder || 0} 
                      onChange={(e) => handleOrderChange(p._id, parseInt(e.target.value) || 0)}
                      className="w-20 h-8"
                    />
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Brak partnerów.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
