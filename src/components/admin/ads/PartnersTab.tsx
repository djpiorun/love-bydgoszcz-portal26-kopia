import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Edit, Search, Filter } from "lucide-react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

type PartnerForm = {
  name: string;
  contactEmail: string;
  website: string;
  contactPhone: string;
  description: string;
  cooperationScope: string;
  status: "active" | "inactive" | "prospect";
  type: "strategic" | "local" | "media" | "sponsor" | "advertiser";
  notes: string;
};

const emptyPartnerForm: PartnerForm = {
  name: "",
  contactEmail: "",
  website: "",
  contactPhone: "",
  description: "",
  cooperationScope: "",
  status: "active",
  type: "advertiser",
  notes: "",
};

interface PartnerFormFieldsProps {
  formData: PartnerForm;
  setFormData: React.Dispatch<React.SetStateAction<PartnerForm>>;
  onSubmit: (e: React.FormEvent) => void;
  isEditing: boolean;
}

function PartnerFormFields({ formData, setFormData, onSubmit, isEditing }: PartnerFormFieldsProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2 col-span-2">
          <Label>Nazwa firmy / partnera *</Label>
          <Input required value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} />
        </div>

        <div className="space-y-2">
          <Label>Typ partnera</Label>
          <Select value={formData.type} onValueChange={v => setFormData(f => ({ ...f, type: v as PartnerForm["type"] }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="strategic">Partner strategiczny</SelectItem>
              <SelectItem value="local">Partner lokalny</SelectItem>
              <SelectItem value="media">Patron medialny</SelectItem>
              <SelectItem value="sponsor">Sponsor wydarzenia</SelectItem>
              <SelectItem value="advertiser">Reklamodawca</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Status współpracy</Label>
          <Select value={formData.status} onValueChange={v => setFormData(f => ({ ...f, status: v as PartnerForm["status"] }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Aktywny</SelectItem>
              <SelectItem value="inactive">Nieaktywny</SelectItem>
              <SelectItem value="prospect">Potencjalny (Lead)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Email kontaktowy</Label>
          <Input type="email" value={formData.contactEmail} onChange={e => setFormData(f => ({ ...f, contactEmail: e.target.value }))} />
        </div>

        <div className="space-y-2">
          <Label>Telefon kontaktowy</Label>
          <Input value={formData.contactPhone} onChange={e => setFormData(f => ({ ...f, contactPhone: e.target.value }))} />
        </div>

        <div className="space-y-2 col-span-2">
          <Label>Strona WWW</Label>
          <Input type="url" value={formData.website} onChange={e => setFormData(f => ({ ...f, website: e.target.value }))} />
        </div>

        <div className="space-y-2 col-span-2">
          <Label>Opis firmy</Label>
          <Textarea value={formData.description} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} />
        </div>

        <div className="space-y-2 col-span-2">
          <Label>Zakres współpracy</Label>
          <Textarea value={formData.cooperationScope} onChange={e => setFormData(f => ({ ...f, cooperationScope: e.target.value }))} />
        </div>

        <div className="space-y-2 col-span-2">
          <Label>Notatki wewnętrzne</Label>
          <Textarea value={formData.notes} onChange={e => setFormData(f => ({ ...f, notes: e.target.value }))} />
        </div>
      </div>
      <Button type="submit" className="w-full">{isEditing ? "Zapisz zmiany" : "Zapisz partnera"}</Button>
    </form>
  );
}

export function PartnersTab() {
  const partners = useQuery(api.ads.getPartners) || [];
  const createPartner = useMutation(api.ads.createPartner);
  const updatePartner = useMutation(api.ads.updatePartner);
  const deletePartner = useMutation(api.ads.deletePartner);

  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<any>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const [addFormData, setAddFormData] = useState<PartnerForm>({ ...emptyPartnerForm });
  const [editFormData, setEditFormData] = useState<PartnerForm>({ ...emptyPartnerForm });

  const handleEditClick = (partner: any) => {
    setEditingId(partner._id);
    setEditFormData({
      name: partner.name || "",
      contactEmail: partner.contactEmail || "",
      website: partner.website || "",
      contactPhone: partner.contactPhone || "",
      description: partner.description || "",
      cooperationScope: partner.cooperationScope || "",
      status: partner.status || "active",
      type: partner.type || "advertiser",
      notes: partner.notes || "",
    });
    setIsEditOpen(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPartner(addFormData);
      toast.success("Partner dodany");
      setIsOpen(false);
      setAddFormData({ ...emptyPartnerForm });
    } catch (error) {
      toast.error("Błąd podczas zapisywania partnera");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updatePartner({ id: editingId, ...editFormData });
      toast.success("Partner zaktualizowany");
      setIsEditOpen(false);
      setEditingId(null);
    } catch (error) {
      toast.error("Błąd podczas zapisywania partnera");
    }
  };

  const handleDelete = async (id: any) => {
    if (confirm("Czy na pewno chcesz usunąć tego partnera?")) {
      await deletePartner({ id });
      toast.success("Partner usunięty");
    }
  };

  const getTypeLabel = (type: string) => {
    const types: Record<string, string> = {
      strategic: "Strategiczny",
      local: "Lokalny",
      media: "Patron medialny",
      sponsor: "Sponsor",
      advertiser: "Reklamodawca",
    };
    return types[type] || type;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active": return <Badge className="bg-green-500">Aktywny</Badge>;
      case "inactive": return <Badge variant="secondary">Nieaktywny</Badge>;
      case "prospect": return <Badge variant="outline">Potencjalny</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  const filteredPartners = partners.filter((p: any) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.contactEmail && p.contactEmail.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === "all" || p.status === statusFilter;
    const matchesType = typeFilter === "all" || p.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Partnerzy i Reklamodawcy</CardTitle>
          <CardDescription>Zarządzanie partnerami, reklamodawcami i współpracującymi firmami (CRM).</CardDescription>
        </div>
        <Button className="gap-2" onClick={() => { setAddFormData({ ...emptyPartnerForm }); setIsOpen(true); }}>
          <Plus className="w-4 h-4" /> Dodaj partnera
        </Button>
      </CardHeader>

      {/* Add Dialog */}
      <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) setAddFormData({ ...emptyPartnerForm }); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Dodaj nowego partnera</DialogTitle>
          </DialogHeader>
          <PartnerFormFields formData={addFormData} setFormData={setAddFormData} onSubmit={handleAddSubmit} isEditing={false} />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={(open) => { setIsEditOpen(open); if (!open) setEditingId(null); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edytuj partnera</DialogTitle>
          </DialogHeader>
          <PartnerFormFields formData={editFormData} setFormData={setEditFormData} onSubmit={handleEditSubmit} isEditing={true} />
        </DialogContent>
      </Dialog>

      <CardContent>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Szukaj po nazwie lub emailu..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Typ partnera" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Wszystkie typy</SelectItem>
                <SelectItem value="strategic">Strategiczny</SelectItem>
                <SelectItem value="local">Lokalny</SelectItem>
                <SelectItem value="media">Patron medialny</SelectItem>
                <SelectItem value="sponsor">Sponsor</SelectItem>
                <SelectItem value="advertiser">Reklamodawca</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Wszystkie statusy</SelectItem>
                <SelectItem value="active">Aktywny</SelectItem>
                <SelectItem value="inactive">Nieaktywny</SelectItem>
                <SelectItem value="prospect">Potencjalny</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="rounded-md border">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium border-b">
              <tr>
                <th className="px-4 py-3">Partner</th>
                <th className="px-4 py-3">Typ / Status</th>
                <th className="px-4 py-3">Kontakt</th>
                <th className="px-4 py-3">Zakres współpracy</th>
                <th className="px-4 py-3 text-right">Akcje</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredPartners.length > 0 ? filteredPartners.map((p: any) => (
                <tr key={p._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-xs shrink-0">
                        {p.name.charAt(0)}
                      </div>
                      <div>
                        <div>{p.name}</div>
                        {p.website && <a href={p.website} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline font-normal">{p.website}</a>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1 items-start">
                      <span className="text-xs text-muted-foreground">{getTypeLabel(p.type || "advertiser")}</span>
                      {getStatusBadge(p.status || "active")}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {p.contactEmail && <div>{p.contactEmail}</div>}
                    {p.contactPhone && <div>{p.contactPhone}</div>}
                    {!p.contactEmail && !p.contactPhone && "-"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs max-w-[200px] truncate" title={p.cooperationScope}>
                    {p.cooperationScope || "-"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEditClick(p)} title="Edytuj"><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(p._id)} title="Usuń"><Trash2 className="w-4 h-4 text-red-500" /></Button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Brak partnerów spełniających kryteria.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}