import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function PricingTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Cennik reklam</CardTitle>
        <CardDescription>Zarządzanie ofertą reklamową i pakietami.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
          <p className="font-medium text-lg mb-2">Moduł w przygotowaniu</p>
          <p>Tutaj zdefiniujesz ceny za poszczególne miejsca reklamowe i pakiety dla partnerów.</p>
        </div>
      </CardContent>
    </Card>
  );
}
