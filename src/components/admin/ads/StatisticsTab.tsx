import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function StatisticsTab() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Statystyki i analityka</CardTitle>
        <CardDescription>Szczegółowe raporty skuteczności kampanii i reklam.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
          <p className="font-medium text-lg mb-2">Moduł w przygotowaniu</p>
          <p>Tutaj znajdą się zaawansowane wykresy, tabele i możliwość eksportu raportów (PDF/CSV).</p>
        </div>
      </CardContent>
    </Card>
  );
}
