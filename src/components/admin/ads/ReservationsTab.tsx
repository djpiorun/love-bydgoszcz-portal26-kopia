import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Badge } from "@/components/ui/badge";

export function ReservationsTab() {
  const campaigns = useQuery(api.ads.getCampaigns) || [];
  
  const upcoming = campaigns
    .filter(c => c.status === "planned" || c.status === "active")
    .sort((a, b) => (a.startDate ?? 0) - (b.startDate ?? 0));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rezerwacje miejsc reklamowych</CardTitle>
        <CardDescription>Harmonogram zaplanowanych i aktywnych kampanii.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {upcoming.length > 0 ? upcoming.map((c) => (
            <div key={c._id} className="flex items-center justify-between p-4 border rounded-lg bg-slate-50">
              <div>
                <h4 className="font-medium">{c.name}</h4>
                <p className="text-sm text-muted-foreground">
                  {c.startDate ? new Date(c.startDate).toLocaleDateString() : "—"} - {c.endDate ? new Date(c.endDate).toLocaleDateString() : "—"}
                </p>
              </div>
              <Badge variant={c.status === 'active' ? 'default' : 'secondary'}>
                {c.status === 'active' ? 'W trakcie' : 'Zaplanowana'}
              </Badge>
            </div>
          )) : (
            <div className="text-center py-8 text-muted-foreground">
              Brak zaplanowanych kampanii.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}