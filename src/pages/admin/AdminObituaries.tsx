import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, X, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function AdminObituaries() {
  const obituaries = useQuery(api.obituaries.getAdminObituaries);
  const updateStatus = useMutation(api.obituaries.updateObituaryStatus);
  const deleteObituary = useMutation(api.obituaries.deleteObituary);
  const [activeTab, setActiveTab] = useState("all");

  if (obituaries === undefined) {
    return <div>Ładowanie...</div>;
  }

  const filteredObituaries = obituaries.filter(ob => {
    if (activeTab === "all") return true;
    return ob.status === activeTab;
  });

  const handleStatusChange = async (id: any, status: "approved" | "rejected") => {
    try {
      await updateStatus({ id, status });
      toast.success(`Status zmieniony na ${status}`);
    } catch (error) {
      toast.error("Wystąpił błąd");
    }
  };

  const handleDelete = async (id: any) => {
    if (confirm("Czy na pewno chcesz usunąć ten wpis?")) {
      try {
        await deleteObituary({ id });
        toast.success("Wpis usunięty");
      } catch (error) {
        toast.error("Wystąpił błąd");
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900">Zarządzanie Strefą Pamięci</h1>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="all">Wszystkie</TabsTrigger>
          <TabsTrigger value="pending">
            Oczekujące 
            {obituaries.filter(o => o.status === 'pending').length > 0 && (
              <span className="ml-2 bg-amber-100 text-amber-700 py-0.5 px-2 rounded-full text-xs font-bold">
                {obituaries.filter(o => o.status === 'pending').length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="approved">Zatwierdzone</TabsTrigger>
          <TabsTrigger value="rejected">Odrzucone</TabsTrigger>
        </TabsList>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Osoba</TableHead>
                <TableHead>Typ</TableHead>
                <TableHead>Zgłaszający</TableHead>
                <TableHead>Data zgłoszenia</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Akcje</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredObituaries.map((obituary) => (
                <TableRow key={obituary._id}>
                  <TableCell className="font-medium">
                    {obituary.firstName} {obituary.lastName}
                  </TableCell>
                  <TableCell className="capitalize">{obituary.type}</TableCell>
                  <TableCell>
                    <div className="text-sm">{obituary.submitterName}</div>
                    <div className="text-xs text-slate-500">{obituary.submitterEmail}</div>
                  </TableCell>
                  <TableCell>{new Date(obituary.createdAt).toLocaleDateString('pl-PL')}</TableCell>
                  <TableCell>
                    <Badge variant={obituary.status === "approved" ? "default" : obituary.status === "rejected" ? "destructive" : "secondary"}>
                      {obituary.status === "approved" ? "Zatwierdzony" : obituary.status === "rejected" ? "Odrzucony" : "Oczekujący"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {obituary.status === "pending" && (
                        <>
                          <Button size="icon" variant="outline" className="text-green-600 hover:text-green-700 hover:bg-green-50" onClick={() => handleStatusChange(obituary._id, "approved")}>
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleStatusChange(obituary._id, "rejected")}>
                            <X className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      <Button size="icon" variant="outline" className="text-slate-600 hover:text-slate-900" onClick={() => window.open(`/nekrologi/${obituary.slug}`, '_blank')}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(obituary._id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredObituaries.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                    Brak wpisów w tej kategorii
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Tabs>
    </div>
  );
}