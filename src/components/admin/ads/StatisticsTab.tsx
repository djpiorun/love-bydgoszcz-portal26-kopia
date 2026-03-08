import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, Eye, MousePointer, DollarSign } from "lucide-react";

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export function StatisticsTab() {
  const stats = useQuery(api.ads.getDashboardStats);

  const campaignData = stats?.topCampaigns.map((c: any) => ({
    name: c.name.length > 12 ? c.name.substring(0, 12) + '…' : c.name,
    views: c.views ?? 0,
    clicks: c.clicks ?? 0,
    ctr: parseFloat(c.ctr ?? "0"),
  })) || [];

  const placementData = stats?.placementOccupancy.map((p: any) => ({
    name: p.name.length > 15 ? p.name.substring(0, 15) + '…' : p.name,
    used: p.used ?? 0,
    available: p.available ?? 0,
  })) || [];

  const kpis = [
    {
      label: "Łączne wyświetlenia",
      value: (stats?.totalViews ?? 0).toLocaleString(),
      icon: Eye,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Łączne kliknięcia",
      value: (stats?.totalClicks ?? 0).toLocaleString(),
      icon: MousePointer,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Średni CTR",
      value: `${stats?.avgCtr ?? "0.0"}%`,
      icon: TrendingUp,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      label: "Szacowany przychód",
      value: `${(stats?.estimatedRevenue ?? 0).toLocaleString()} zł`,
      icon: DollarSign,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg ${kpi.bg} flex items-center justify-center`}>
                  <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{kpi.label}</p>
                  <p className="text-xl font-bold">{kpi.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Wyświetlenia i kliknięcia wg kampanii</CardTitle>
            <CardDescription>Top 5 kampanii według wyświetleń</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              {campaignData.length > 0 ? (
                <ResponsiveContainer key="stats-campaign-chart" width="100%" height="100%">
                  <BarChart data={campaignData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <Tooltip
                      cursor={{ fill: '#f1f5f9' }}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      isAnimationActive={false}
                    />
                    <Bar dataKey="views" name="Wyświetlenia" fill="#3b82f6" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                    <Bar dataKey="clicks" name="Kliknięcia" fill="#10b981" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  Brak danych do wyświetlenia
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Zajętość miejsc reklamowych</CardTitle>
            <CardDescription>Liczba przypisanych reklam do miejsc</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[280px] w-full">
              {placementData.length > 0 ? (
                <ResponsiveContainer key="stats-placement-chart" width="100%" height="100%">
                  <BarChart data={placementData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} width={100} />
                    <Tooltip
                      cursor={{ fill: '#f1f5f9' }}
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      isAnimationActive={false}
                    />
                    <Bar dataKey="used" name="Zajęte" fill="#3b82f6" radius={[0, 4, 4, 0]} stackId="a" isAnimationActive={false} />
                    <Bar dataKey="available" name="Wolne" fill="#e2e8f0" radius={[0, 4, 4, 0]} stackId="a" isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                  Brak danych do wyświetlenia
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {campaignData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">CTR wg kampanii (%)</CardTitle>
            <CardDescription>Współczynnik klikalności dla każdej kampanii</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[200px] w-full">
              <ResponsiveContainer key="stats-ctr-chart" width="100%" height="100%">
                <LineChart data={campaignData} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip
                    cursor={{ stroke: '#3b82f6', strokeWidth: 1 }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: any) => [`${value}%`, 'CTR']}
                    isAnimationActive={false}
                  />
                  <Line type="monotone" dataKey="ctr" name="CTR %" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6', r: 4 }} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}