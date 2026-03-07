import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export function InquiriesTab() {
  const inquiries = useQuery(api.ads.getInquiries) || [];
  const updateStatus = useMutation(api.ads.updateInquiryStatus);

  const handleStatusChange = async (id: any, status: any) => {
    try {
      await updateStatus({ id, status });
      toast.success("Status zaktualizowany");
    } catch (error) {
      toast.error("Błąd podczas aktualizacji statusu");
    }
  };

  return (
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
                <th className="px-4 py-3">Wiadomość</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {inquiries.length > 0 ? inquiries.map((i: any) => (
                <tr key={i._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-muted-foreground">{new Date(i.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3 font-medium">
                    {i.companyName}
                    <span className="block text-xs text-muted-foreground font-normal">{i.email}</span>
                  </td>
                  <td className="px-4 py-3">{i.adType || '-'}</td>
                  <td className="px-4 py-3">
                    <Select value={i.status} onValueChange={(v) => handleStatusChange(i._id, v)}>
                      <SelectTrigger className="w-[130px] h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">Nowe</SelectItem>
                        <SelectItem value="in_progress">W trakcie</SelectItem>
                        <SelectItem value="finished">Zakończone</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground max-w-xs truncate" title={i.message}>
                    {i.message}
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
  );
}
