import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Megaphone, Image as ImageIcon, LayoutTemplate, Users, MessageSquare, Calendar, DollarSign, Plus, Search, MoreHorizontal } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function AdminAds() {
  const campaigns = useQuery(api.ads.getCampaigns) || [];
  const creatives = useQuery(api.ads.getCreatives) || [];
  const partners = useQuery(api.ads.getPartners) || [];
  const inquiries = useQuery(api.ads.getInquiries) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Centrum Reklamy</h1>
        <p className="text-muted-foreground">Zarządzaj kampaniami, przestrzenią reklamową i partnerami.</p>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="bg-white border border-slate-200 p-1 h-auto flex-wrap gap-1 justify-start">
          <TabsTrigger value="dashboard" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><BarChart3 className="w-4 h-4" /> Dashboard</TabsTrigger>
          <TabsTrigger value="kampanie" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><Megaphone className="w-4 h-4" /> Kampanie</TabsTrigger>
          <TabsTrigger value="reklamy" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><ImageIcon className="w-4 h-4" /> Reklamy (Kreacje)</TabsTrigger>
          <TabsTrigger value="miejsca" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><LayoutTemplate className="w-4 h-4" /> Miejsca reklamowe</TabsTrigger>
          <TabsTrigger value="partnerzy" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><Users className="w-4 h-4" /> Partnerzy</TabsTrigger>
          <TabsTrigger value="zapytania" className="gap-2 data-[state=active]:bg-blue-50 data-[state=active]:text-blue-700"><MessageSquare className="w-4 h-4" /> Zapytania</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Aktywne kampanie</CardTitle>
                <Megaphone className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12</div>
                <p className="text-xs text-muted-foreground">+2 od zeszłego miesiąca</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Wyświetlenia reklam</CardTitle>
                <ImageIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1.2M</div>
                <p className="text-xs text-muted-foreground">+15% od zeszłego miesiąca</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Średni CTR</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2.4%</div>
                <p className="text-xs text-muted-foreground">+0.2% od zeszłego miesiąca</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Przychód (szacowany)</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">14 500 zł</div>
                <p className="text-xs text-muted-foreground">+8% od zeszłego miesiąca</p>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Najlepsze kampanie</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                      <div>
                        <p className="font-medium">Kampania Wiosenna {i}</p>
                        <p className="text-sm text-muted-foreground">Partner: Firma {i}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{(Math.random() * 5 + 1).toFixed(1)}% CTR</p>
                        <p className="text-sm text-muted-foreground">{Math.floor(Math.random() * 100000)} wyświetleń</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Kończące się wkrótce</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-4 border-b pb-4 last:border-0 last:pb-0">
                      <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium">Promocja Weekendowa</p>
                        <p className="text-sm text-amber-600">Kończy się za {i} dni</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="kampanie">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Kampanie reklamowe</CardTitle>
                <CardDescription>Zarządzaj aktywnymi i zaplanowanymi kampaniami.</CardDescription>
              </div>
              <Button className="gap-2"><Plus className="w-4 h-4" /> Nowa kampania</Button>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mb-6">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Szukaj kampanii..." className="pl-8" />
                </div>
              </div>
              <div className="rounded-md border">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 font-medium border-b">
                    <tr>
                      <th className="px-4 py-3">Nazwa kampanii</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Data emisji</th>
                      <th className="px-4 py-3">Budżet</th>
                      <th className="px-4 py-3 text-right">Akcje</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {campaigns.length > 0 ? campaigns.map((c: any) => (
                      <tr key={c._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium">{c.name}</td>
                        <td className="px-4 py-3">
                          <Badge variant={c.status === 'active' ? 'default' : 'secondary'}>{c.status}</Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {new Date(c.startDate).toLocaleDateString()} - {new Date(c.endDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">{c.budget ? `${c.budget} zł` : '-'}</td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="ghost" size="icon"><MoreHorizontal className="w-4 h-4" /></Button>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Brak kampanii. Dodaj pierwszą kampanię.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reklamy">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Reklamy (Kreacje)</CardTitle>
                <CardDescription>Zarządzaj banerami, artykułami sponsorowanymi i innymi kreacjami.</CardDescription>
              </div>
              <Button className="gap-2"><Plus className="w-4 h-4" /> Dodaj reklamę</Button>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 font-medium border-b">
                    <tr>
                      <th className="px-4 py-3">Nazwa / Podgląd</th>
                      <th className="px-4 py-3">Typ</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Statystyki</th>
                      <th className="px-4 py-3 text-right">Akcje</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {creatives.length > 0 ? creatives.map((c: any) => (
                      <tr key={c._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-100 rounded flex items-center justify-center">
                            <ImageIcon className="w-4 h-4 text-slate-400" />
                          </div>
                          {c.name}
                        </td>
                        <td className="px-4 py-3">{c.type}</td>
                        <td className="px-4 py-3">
                          <Badge variant={c.isActive ? 'default' : 'secondary'}>{c.isActive ? 'Aktywna' : 'Nieaktywna'}</Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {c.views || 0} wyśw. / {c.clicks || 0} klik.
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="ghost" size="icon"><MoreHorizontal className="w-4 h-4" /></Button>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Brak kreacji reklamowych.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="miejsca">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Miejsca reklamowe</CardTitle>
                <CardDescription>Zarządzaj strefami na stronie, gdzie wyświetlają się reklamy.</CardDescription>
              </div>
              <Button className="gap-2"><Plus className="w-4 h-4" /> Dodaj miejsce</Button>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {['Banner Główny (Top)', 'Sidebar Prawy', 'Pod Artykułem', 'Środek Artykułu', 'Slider Partnerów'].map((miejsce, i) => (
                  <Card key={i} className="bg-slate-50 border-slate-200">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">{miejsce}</CardTitle>
                      <CardDescription>Wymiary: {i % 2 === 0 ? '1140x200' : '300x250'}px</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Aktywne reklamy:</span>
                        <span className="font-medium">{Math.floor(Math.random() * 3) + 1} / 5</span>
                      </div>
                      <Button variant="outline" className="w-full mt-4 bg-white">Zarządzaj rotacją</Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="partnerzy">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Partnerzy i Reklamodawcy</CardTitle>
                <CardDescription>Baza firm współpracujących i ich logotypy.</CardDescription>
              </div>
              <Button className="gap-2"><Plus className="w-4 h-4" /> Dodaj partnera</Button>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 font-medium border-b">
                    <tr>
                      <th className="px-4 py-3">Partner</th>
                      <th className="px-4 py-3">Kontakt</th>
                      <th className="px-4 py-3">Strona WWW</th>
                      <th className="px-4 py-3 text-right">Akcje</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {partners.length > 0 ? partners.map((p: any) => (
                      <tr key={p._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium flex items-center gap-3">
                          <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-xs">
                            {p.name.charAt(0)}
                          </div>
                          {p.name}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{p.contactEmail || '-'}</td>
                        <td className="px-4 py-3 text-blue-600 hover:underline">{p.website || '-'}</td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="ghost" size="icon"><MoreHorizontal className="w-4 h-4" /></Button>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">Brak partnerów w bazie.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="zapytania">
          <Card>
            <CardHeader>
              <CardTitle>Zapytania reklamowe</CardTitle>
              <CardDescription>Wiadomości z formularza "Reklamuj się u nas".</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 font-medium border-b">
                    <tr>
                      <th className="px-4 py-3">Data</th>
                      <th className="px-4 py-3">Firma / Osoba</th>
                      <th className="px-4 py-3">Typ reklamy</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Akcje</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {inquiries.length > 0 ? inquiries.map((i: any) => (
                      <tr key={i._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-muted-foreground">{new Date(i.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3 font-medium">{i.companyName}</td>
                        <td className="px-4 py-3">{i.adType || '-'}</td>
                        <td className="px-4 py-3">
                          <Badge variant={i.status === 'new' ? 'destructive' : 'secondary'}>
                            {i.status === 'new' ? 'Nowe' : i.status === 'in_progress' ? 'W trakcie' : 'Zakończone'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="ghost" size="sm">Zobacz</Button>
                        </td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Brak nowych zapytań.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  );
}
