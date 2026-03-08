import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Search, Mail, Phone } from "lucide-react";
import { useState } from "react";

const STATUS_LABELS: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  new: { label: "Nowe", variant: "default" },
  in_progress: { label: "W trakcie", variant: "secondary" },
  offer_sent: { label: "Oferta wysłana", variant: "outline" },
  finished: { label: "Zakończone", variant: "secondary" },
  rejected: { label: "Odrzucone", variant: "destructive" },
};

export function InquiriesTab() {
  const inquiries = useQuery(api.ads.getInquiries) || [];
  const updateStatus = useMutation(api.ads.updateInquiryStatus);
  const deleteInquiry = useMutation(api.ads.deleteInquiry);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const handleStatusChange = async (id: any, status: any) => {
    try {
      await updateStatus({ id, status });
      toast.success("Status zaktualizowany");
    } catch (error) {
      toast.error("Błąd podczas aktualizacji statusu");
    }
  };

  const handleDelete = async (id: any) => {
    if (confirm("Czy na pewno chcesz usunąć to zapytanie?")) {
      try {
        await deleteInquiry({ id });
        toast.success("Zapytanie usunięte");
      } catch (error) {
        toast.error("Błąd podczas usuwania");
      }
    }
  };

  const filtered = inquiries.filter((i: any) => {
    const matchSearch = !search || 
      i.companyName?.toLowerCase().includes(search.toLowerCase()) ||
      i.email?.toLowerCase().includes(search.toLowerCase()) ||
      i.contactPerson?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || i.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const newCount = inquiries.filter((i: any) => i.status === "new").length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              Zapytania reklamowe
              {newCount > 0 && (
                <Badge className="bg-blue-600 text-white">{newCount} nowych</Badge>
              )}
            </CardTitle>
            <CardDescription>Wiadomości z formularza "Reklamuj się u nas".</CardDescription>
          </div>
        </div>
        <div className="flex gap-3 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Szukaj po firmie, emailu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Wszystkie statusy" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Wszystkie</SelectItem>
              <SelectItem value="new">Nowe</SelectItem>
              <SelectItem value="in_progress">W trakcie</SelectItem>
              <SelectItem value="offer_sent">Oferta wysłana</SelectItem>
              <SelectItem value="finished">Zakończone</SelectItem>
              <SelectItem value="rejected">Odrzucone</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {filtered.length > 0 ? filtered.map((i: any) => (
            <div key={i._id} className={`border rounded-lg p-4 hover:bg-slate-50 transition-colors ${i.status === 'new' ? 'border-blue-200 bg-blue-50/30' : ''}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold text-sm">{i.companyName}</h4>
                    {i.adType && (
                      <Badge variant="outline" className="text-xs">{i.adType}</Badge>
                    )}
                    {i.budget && (
                      <Badge variant="outline" className="text-xs text-green-700 border-green-200 bg-green-50">{i.budget}</Badge>
                    )}
                  </div>
                  {i.contactPerson && (
                    <p className="text-xs text-muted-foreground mb-1">{i.contactPerson}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                    <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{i.email}</span>
                    {i.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{i.phone}</span>}
                    <span>{new Date(i.createdAt).toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-sm text-slate-700 bg-white border rounded p-2">{i.message}</p>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <Select value={i.status} onValueChange={(v) => handleStatusChange(i._id, v)}>
                    <SelectTrigger className="w-[150px] h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">Nowe</SelectItem>
                      <SelectItem value="in_progress">W trakcie</SelectItem>
                      <SelectItem value="offer_sent">Oferta wysłana</SelectItem>
                      <SelectItem value="finished">Zakończone</SelectItem>
                      <SelectItem value="rejected">Odrzucone</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() => handleDelete(i._id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          )) : (
            <div className="text-center py-12 text-muted-foreground">
              <Mail className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>Brak zapytań spełniających kryteria.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}