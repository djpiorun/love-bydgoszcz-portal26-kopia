import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, X, Trash2, Eye, Edit } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function AdminObituaries() {
  const obituaries = useQuery(api.obituaries.getAdminObituaries);
  const updateStatus = useMutation(api.obituaries.updateObituaryStatus);
  const deleteObituary = useMutation(api.obituaries.deleteObituary);
  const updateObituary = useMutation(api.obituaries.updateObituary);
  const [activeTab, setActiveTab] = useState("all");
  const [editingObituary, setEditingObituary] = useState<any>(null);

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

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingObituary) return;
    try {
      await updateObituary({
        id: editingObituary._id,
        type: editingObituary.type,
        firstName: editingObituary.firstName,
        lastName: editingObituary.lastName,
        age: editingObituary.age,
        image: editingObituary.image,
        birthDate: editingObituary.birthDate,
        deathDate: editingObituary.deathDate,
        city: editingObituary.city,
        profession: editingObituary.profession,
        shortDescription: editingObituary.shortDescription,
        title: editingObituary.title,
        content: editingObituary.content,
        funeralDate: editingObituary.funeralDate,
        funeralTime: editingObituary.funeralTime,
        funeralPlace: editingObituary.funeralPlace,
        cemeteryPlace: editingObituary.cemeteryPlace,
        submitterName: editingObituary.submitterName,
        submitterEmail: editingObituary.submitterEmail,
        submitterPhone: editingObituary.submitterPhone,
        submitterRelation: editingObituary.submitterRelation,
      });
      toast.success("Wpis zaktualizowany");
      setEditingObituary(null);
    } catch (error) {
      toast.error("Wystąpił błąd podczas aktualizacji");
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
                    <div className="text-sm">{obituary.submitterName || "Brak danych"}</div>
                    <div className="text-xs text-slate-500">{obituary.submitterEmail || "Bez e-maila"}</div>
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
                      <Button size="icon" variant="outline" className="text-slate-600 hover:text-slate-900" onClick={() => window.open(`/nekrolog/${obituary.slug}`, '_blank')}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      {obituary.status !== "rejected" && (
                        <>
                          <Button size="icon" variant="outline" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={() => setEditingObituary(obituary)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(obituary._id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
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

      {editingObituary && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={(e) => {
            if (e.currentTarget === e.target) setEditingObituary(null);
          }}
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <h2 className="text-lg font-bold">Edytuj wpis</h2>
              <Button variant="ghost" size="sm" onClick={() => setEditingObituary(null)}>
                Zamknij
              </Button>
            </div>
            <div className="p-5">
              <form onSubmit={handleEditSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Imię</Label>
                    <Input value={editingObituary.firstName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditingObituary({...editingObituary, firstName: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Nazwisko</Label>
                    <Input value={editingObituary.lastName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditingObituary({...editingObituary, lastName: e.target.value})} required />
                  </div>
                  <div className="space-y-2">
                    <Label>Wiek</Label>
                    <Input value={editingObituary.age || ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditingObituary({...editingObituary, age: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Data śmierci</Label>
                    <Input type="date" value={editingObituary.deathDate || ''} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEditingObituary({...editingObituary, deathDate: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Treść</Label>
                  <Textarea value={editingObituary.content} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setEditingObituary({...editingObituary, content: e.target.value})} rows={6} required />
                </div>
                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setEditingObituary(null)}>Anuluj</Button>
                  <Button type="submit">Zapisz zmiany</Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
