import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Trash2, Edit, Filter } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const emptyForm = {
  name: "",
  partnerId: "",
  startDate: "",
  endDate: "",
  budget: "",
  status: "planned" as "planned" | "active" | "paused" | "finished",
};

type CampaignForm = typeof emptyForm;

interface CampaignFormFieldsProps {
  form: CampaignForm;
  setForm: React.Dispatch<React.SetStateAction<CampaignForm>>;
  partners: Array<{ _id: string; name: string }>;
}

function CampaignFormFields({ form, setForm, partners }: CampaignFormFieldsProps) {
  return (
    <>
      <div className="space-y-2">
        <Label>Nazwa kampanii</Label>
        <Input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
      </div>
      <div className="space-y-2">
        <Label>Partner</Label>
        <Select value={form.partnerId} onValueChange={(v) => setForm((f) => ({ ...f, partnerId: v }))}>
          <SelectTrigger><SelectValue placeholder="Wybierz partnera" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Brak partnera</SelectItem>
            {partners.map((p) => (
              <SelectItem key={p._id} value={p._id}>{p.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Data rozpoczęcia</Label>
          <Input type="date" required value={form.startDate} onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label>Data zakończenia</Label>
          <Input type="date" required value={form.endDate} onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Budżet (zł)</Label>
          <Input type="number" value={form.budget} onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))} />
        </div>
        <div className="space-y-2">
          <Label>Status</Label>
          <Select value={form.status} onValueChange={(v) => setForm((f) => ({ ...f, status: v as any }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="planned">Zaplanowana</SelectItem>
              <SelectItem value="active">Aktywna</SelectItem>
              <SelectItem value="paused">Wstrzymana</SelectItem>
              <SelectItem value="finished">Zakończona</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </>
  );
}

export function CampaignsTab() {
  const campaigns = useQuery(api.ads.getCampaigns) || [];
  const partners = useQuery(api.ads.getPartners) || [];
  const createCampaign = useMutation(api.ads.createCampaign);
  const updateCampaign = useMutation(api.ads.updateCampaign);
  const deleteCampaign = useMutation(api.ads.deleteCampaign);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"ad_campaigns"> | null>(null);

  const [addForm, setAddForm] = useState({ ...emptyForm });
  const [editForm, setEditForm] = useState({ ...emptyForm });

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const handleEditClick = (campaign: any) => {
    setEditingId(campaign._id as Id<"ad_campaigns">);
    setEditForm({
      name: campaign.name,
      partnerId: campaign.partnerId || "none",
      startDate: new Date(campaign.startDate).toISOString().split("T")[0],
      endDate: new Date(campaign.endDate).toISOString().split("T")[0],
      budget: campaign.budget ? campaign.budget.toString() : "",
      status: campaign.status,
    });
    setIsEditOpen(true);
  };

  const buildPayload = (form: CampaignForm) => ({
    name: form.name,
    partnerId: form.partnerId === "none" || !form.partnerId ? undefined : form.partnerId,
    startDate: new Date(form.startDate).getTime(),
    endDate: new Date(form.endDate).getTime(),
    budget: form.budget ? parseFloat(form.budget) : undefined,
    status: form.status,
  });

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCampaign(buildPayload(addForm));
      toast.success("Kampania dodana pomyślnie");
      setIsAddOpen(false);
      setAddForm({ ...emptyForm });
    } catch {
      toast.error("Błąd podczas zapisywania kampanii");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    try {
      await updateCampaign({ id: editingId, ...buildPayload(editForm) });
      toast.success("Kampania zaktualizowana");
      setIsEditOpen(false);
      setEditingId(null);
    } catch {
      toast.error("Błąd podczas zapisywania kampanii");
    }
  };

  const handleDelete = async (id: Id<"ad_campaigns">) => {
    if (confirm("Czy na pewno chcesz usunąć tę kampanię?")) {
      await deleteCampaign({ id });
      toast.success("Kampania usunięta");
    }
  };

  const filteredCampaigns = campaigns.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Kampanie reklamowe</CardTitle>
          <CardDescription>Zarządzaj aktywnymi i zaplanowanymi kampaniami.</CardDescription>
        </div>
        <Button className="gap-2" onClick={() => setIsAddOpen(true)}>
          <Plus className="w-4 h-4" /> Nowa kampania
        </Button>
      </CardHeader>

      {/* Add Dialog */}
      <Dialog open={isAddOpen} onOpenChange={(open) => { setIsAddOpen(open); if (!open) setAddForm({ ...emptyForm }); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dodaj nową kampanię</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <CampaignFormFields form={addForm} setForm={setAddForm} partners={partners} />
            <Button type="submit" className="w-full">Zapisz kampanię</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={(open) => { setIsEditOpen(open); if (!open) setEditingId(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edytuj kampanię</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <CampaignFormFields form={editForm} setForm={setEditForm} partners={partners} />
            <Button type="submit" className="w-full">Zapisz zmiany</Button>
          </form>
        </DialogContent>
      </Dialog>

      <CardContent>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Szukaj kampanii..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Wszystkie statusy</SelectItem>
              <SelectItem value="planned">Zaplanowana</SelectItem>
              <SelectItem value="active">Aktywna</SelectItem>
              <SelectItem value="paused">Wstrzymana</SelectItem>
              <SelectItem value="finished">Zakończona</SelectItem>
            </SelectContent>
          </Select>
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
              {filteredCampaigns.length > 0 ? filteredCampaigns.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3">
                    <Badge variant={c.status === "active" ? "default" : "secondary"}>{c.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(c.startDate).toLocaleDateString()} - {new Date(c.endDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">{c.budget ? `${c.budget} zł` : "-"}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEditClick(c)} title="Edytuj"><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(c._id as Id<"ad_campaigns">)} title="Usuń"><Trash2 className="w-4 h-4 text-red-500" /></Button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Brak kampanii spełniających kryteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}