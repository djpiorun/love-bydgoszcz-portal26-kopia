import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function GraphicsLibraryTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Biblioteka grafik</CardTitle>
        <CardDescription>Centralne repozytorium materiałów reklamowych.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
          <p className="font-medium text-lg mb-2">Moduł w przygotowaniu</p>
          <p>Tutaj wgrasz i będziesz zarządzać plikami graficznymi (bannery, logotypy).</p>
        </div>
      </CardContent>
    </Card>
  );
}
