import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function SettingsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ustawienia modułu</CardTitle>
        <CardDescription>Konfiguracja techniczna systemu reklamowego.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
          <p className="font-medium text-lg mb-2">Moduł w przygotowaniu</p>
          <p>Tutaj znajdą się domyślne ustawienia, limity rotacji i integracje.</p>
        </div>
      </CardContent>
    </Card>
  );
}
