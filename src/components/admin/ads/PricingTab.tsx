import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2 } from "lucide-react";

export function PricingTab() {
  const pricing = [
    { id: 1, name: "Artykuł sponsorowany", price: "500 zł", unit: "za publikację", description: "Publikacja na stronie głównej przez 7 dni" },
    { id: 2, name: "Baner Główny (Top)", price: "1200 zł", unit: "za miesiąc", description: "Rotacja max 3 reklamy, wymiary 1140x200" },
    { id: 3, name: "Baner Boczny (Kwadrat)", price: "800 zł", unit: "za miesiąc", description: "Rotacja max 5 reklam, wymiary 300x250" },
    { id: 4, name: "Pakiet Premium", price: "2500 zł", unit: "za miesiąc", description: "Artykuł + Baner Główny + Post FB" },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Cennik reklam</CardTitle>
          <CardDescription>Zarządzanie ofertą reklamową i pakietami.</CardDescription>
        </div>
        <Button className="gap-2"><Plus className="w-4 h-4" /> Dodaj pozycję</Button>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b">
              <tr>
                <th className="px-4 py-3">Nazwa usługi / pakietu</th>
                <th className="px-4 py-3">Cena netto</th>
                <th className="px-4 py-3">Jednostka</th>
                <th className="px-4 py-3">Opis</th>
                <th className="px-4 py-3 text-right">Akcje</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {pricing.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 font-bold text-blue-600">{p.price}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.unit}</td>
                  <td className="px-4 py-3 text-muted-foreground">{p.description}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon"><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon"><Trash2 className="w-4 h-4 text-red-500" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
