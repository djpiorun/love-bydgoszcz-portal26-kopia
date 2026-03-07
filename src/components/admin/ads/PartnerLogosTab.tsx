import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function PartnerLogosTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Logotypy partnerów</CardTitle>
        <CardDescription>Zarządzaj logotypami wyświetlanymi w portalu (np. w stopce, sliderze).</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
          <p className="font-medium text-lg mb-2">Moduł w przygotowaniu</p>
          <p>Tutaj będzie można zarządzać kolejnością i miejscem wyświetlania logotypów partnerów.</p>
        </div>
      </CardContent>
    </Card>
  );
}
