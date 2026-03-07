import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ReservationsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Rezerwacje miejsc reklamowych</CardTitle>
        <CardDescription>Kalendarz zajętości przestrzeni reklamowej.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
          <p className="font-medium text-lg mb-2">Moduł w przygotowaniu</p>
          <p>Tutaj będzie widok kalendarza z zaplanowanymi kampaniami i wolnymi terminami.</p>
        </div>
      </CardContent>
    </Card>
  );
}
