import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Check, Pencil, Plus, Save, Settings2, Shield, Trash2, Trophy, Users } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { ADMIN_CATEGORY_DEFINITIONS, getAdminCategoryDefinition, type AdminCategorySubcategory } from "@/lib/adminCategories";

type CategoryItem = {
  _id?: Id<"category_settings">;
  key: string;
  label: string;
  description?: string;
  color?: string;
  icon?: string;
  type?: "basic" | "advanced";
  routeSlug?: string;
  subcategories?: AdminCategorySubcategory[];
  order: number;
  isActive: boolean;
  isDefault?: boolean;
};

type SportTeamForm = {
  id?: Id<"sport_teams">;
  name: string;
  shortName: string;
  slug: string;
  sportType: "pilka_nozna" | "zuzel" | "siatkowka" | "inne";
  league: string;
  city: string;
  stadium: string;
  website: string;
  isActive: boolean;
};

type PoliticianForm = {
  id?: Id<"politicians">;
  fullName: string;
  slug: string;
  party: string;
  position: string;
  photo: string;
  websiteUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  bio: string;
  isActive: boolean;
};

type SportPlayerForm = {
  id?: Id<"sport_players">;
  fullName: string;
  slug: string;
  teamId?: Id<"sport_teams">;
  teamName: string;
  sportType: "pilka_nozna" | "zuzel" | "siatkowka" | "inne";
  number: string;
  position: string;
  photo: string;
  bio: string;
  isActive: boolean;
};

type CategoryEntityItem = {
  _id: Id<"category_entities">;
  categoryKey: string;
  entityType: string;
  name: string;
  slug: string;
  description?: string;
  color?: string;
  icon?: string;
  parentId?: Id<"category_entities">;
  externalRef?: string;
  metadata?: string;
  isActive?: boolean;
  order?: number;
};

type CategoryEntityForm = {
  id?: Id<"category_entities">;
  entityType: string;
  name: string;
  slug: string;
  description: string;
  color: string;
  icon: string;
  parentId?: Id<"category_entities">;
  externalRef: string;
  metadata: string;
  isActive: boolean;
  order: number;
};

type EntitySectionConfig = {
  type: string;
  label: string;
  description: string;
  supportsParent?: boolean;
};

const ENTITY_SECTION_CONFIG: Record<string, EntitySectionConfig[]> = {
  sport: [
    { type: "sport_league", label: "Ligi", description: "Rozgrywki ligowe dostępne do przypinania w artykułach." },
    { type: "sport_season", label: "Sezony", description: "Sezony powiązane z ligami i materiałami sportowymi.", supportsParent: true },
    { type: "sport_table", label: "Tabele i rankingi", description: "Ranking lub tabela ligowa dla artykułu.", supportsParent: true },
    { type: "sport_event", label: "Wydarzenia i mecze", description: "Mecze, kolejki i wydarzenia sportowe.", supportsParent: true },
  ],
  polityka: [
    { type: "political_group", label: "Ugrupowania", description: "Partie, komitety i kluby polityczne." },
    { type: "political_position", label: "Stanowiska", description: "Stanowiska i funkcje publiczne." },
    { type: "political_material_type", label: "Typy materiałów", description: "Format materiału politycznego." },
    { type: "political_event", label: "Wydarzenia polityczne", description: "Timeline, głosowania i wydarzenia.", supportsParent: true },
  ],
  inwestycje: [
    { type: "investment_entity", label: "Inwestycje", description: "Główna baza inwestycji." },
    { type: "investment_contractor", label: "Wykonawcy", description: "Firmy i wykonawcy." },
    { type: "investment_location", label: "Lokalizacje", description: "Adresy i obszary inwestycji." },
    { type: "investment_status", label: "Statusy", description: "Status realizacji inwestycji." },
    { type: "investment_phase", label: "Etapy", description: "Etapy prac i harmonogram." },
    { type: "investment_type", label: "Typy inwestycji", description: "Typy i segmenty inwestycyjne." },
  ],
  nasze_dzialania: [
    { type: "action_partner", label: "Partnerzy", description: "Partnerzy akcji, projektów i kampanii." },
    { type: "action_project", label: "Projekty", description: "Projekty redakcyjne i społeczne." },
    { type: "action_campaign", label: "Kampanie", description: "Kampanie przypinane do artykułów." },
    { type: "action_type", label: "Typy działań", description: "Typy aktywności i formatów działań." },
    { type: "action_result", label: "Wyniki i efekty", description: "Rezultaty, KPI i efekty działań." },
  ],
};

function createTeamDraft(): SportTeamForm {
  return {
    name: "",
    shortName: "",
    slug: "",
    sportType: "pilka_nozna",
    league: "",
    city: "Bydgoszcz",
    stadium: "",
    website: "",
    isActive: true,
  };
}

function createPoliticianDraft(): PoliticianForm {
  return {
    fullName: "",
    slug: "",
    party: "",
    position: "",
    photo: "",
    websiteUrl: "",
    facebookUrl: "",
    twitterUrl: "",
    bio: "",
    isActive: true,
  };
}

function createPlayerDraft(): SportPlayerForm {
  return {
    fullName: "",
    slug: "",
    teamName: "",
    sportType: "pilka_nozna",
    number: "",
    position: "",
    photo: "",
    bio: "",
    isActive: true,
  };
}

function createEntityDraft(entityType = ""): CategoryEntityForm {
  return {
    entityType,
    name: "",
    slug: "",
    description: "",
    color: "#0f172a",
    icon: "",
    externalRef: "",
    metadata: "",
    isActive: true,
    order: 0,
  };
}

function normalizeSlug(value: string) {
  return value
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (char) => ({ ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" }[char] ?? char))
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CategorySettingsSection() {
  const [activeCategoryKey, setActiveCategoryKey] = useState("miasto");
  const [draftCategory, setDraftCategory] = useState<CategoryItem | null>(null);
  const [teamDraft, setTeamDraft] = useState<SportTeamForm>(createTeamDraft());
  const [playerDraft, setPlayerDraft] = useState<SportPlayerForm>(createPlayerDraft());
  const [politicianDraft, setPoliticianDraft] = useState<PoliticianForm>(createPoliticianDraft());
  const [entityDrafts, setEntityDrafts] = useState<Record<string, CategoryEntityForm>>({});

  const categories = useQuery(api.settings.getCategories) as CategoryItem[] | undefined;
  const teams = useQuery(api.sportTeams.list, activeCategoryKey === "sport" ? {} : "skip") as any[] | undefined;
  const players = useQuery(api.sportPlayers.list, activeCategoryKey === "sport" ? {} : "skip") as any[] | undefined;
  const politicians = useQuery(api.politicians.list, activeCategoryKey === "polityka" ? {} : "skip") as any[] | undefined;
  const categoryEntities = useQuery(
    api.categoryEntities.byCategory,
    activeCategoryKey && activeCategoryKey !== "__new__" ? { categoryKey: activeCategoryKey } : "skip",
  ) as CategoryEntityItem[] | undefined;
  const saveCategory = useMutation(api.settings.saveCategory);
  const deleteCategory = useMutation(api.settings.deleteCategory);
  const seedDefaultCategories = useMutation(api.settings.seedDefaultCategories);
  const saveTeam = useMutation(api.sportTeams.save);
  const removeTeam = useMutation(api.sportTeams.remove);
  const savePlayer = useMutation(api.sportPlayers.save);
  const removePlayer = useMutation(api.sportPlayers.remove);
  const savePolitician = useMutation(api.politicians.save);
  const removePolitician = useMutation(api.politicians.remove);
  const saveCategoryEntity = useMutation(api.categoryEntities.save);
  const removeCategoryEntity = useMutation(api.categoryEntities.remove);

  const resolvedCategories = useMemo(() => {
    if (categories && categories.length > 0) return categories;
      return ADMIN_CATEGORY_DEFINITIONS.map((category, index) => ({
      key: category.value,
      label: category.label,
      description: category.description,
      color: category.color,
      icon: "",
      type: category.type,
      routeSlug: category.routeSlug,
      subcategories: category.subcategories,
      order: index + 1,
      isActive: true,
      isDefault: true,
    }));
  }, [categories]);

  useEffect(() => {
    if (!resolvedCategories.length) return;
    const current = resolvedCategories.find((category) => category.key === activeCategoryKey);
    const nextCategory = current ?? resolvedCategories[0];
    setActiveCategoryKey(nextCategory.key);
    setDraftCategory({
      ...nextCategory,
      subcategories: nextCategory.subcategories ? [...nextCategory.subcategories] : [],
    });
  }, [activeCategoryKey, resolvedCategories]);

  const handleSeedCategories = async () => {
    try {
      await seedDefaultCategories({});
      toast.success("Kategorie systemowe zostały zainicjalizowane");
    } catch {
      toast.error("Nie udało się zainicjalizować kategorii");
    }
  };

  const handleSaveCategory = async () => {
    if (!draftCategory) return;
    if (!draftCategory.key.trim() || !draftCategory.label.trim()) {
      toast.error("Klucz i nazwa kategorii są wymagane");
      return;
    }
    try {
      await saveCategory({
        id: draftCategory._id,
        key: draftCategory.key.trim(),
        label: draftCategory.label.trim(),
        description: draftCategory.description?.trim() || undefined,
        color: draftCategory.color || undefined,
        icon: draftCategory.icon?.trim() || undefined,
        type: draftCategory.type,
        routeSlug: draftCategory.routeSlug?.trim() || undefined,
        subcategories: draftCategory.subcategories?.filter((item) => item.label.trim()).map((item) => ({
          key: item.key.trim() || normalizeSlug(item.label),
          label: item.label.trim(),
          description: item.description?.trim() || undefined,
          isActive: item.isActive !== false,
        })),
        order: draftCategory.order,
        isActive: draftCategory.isActive,
        isDefault: draftCategory.isDefault,
      });
      toast.success("Kategoria zapisana");
    } catch {
      toast.error("Nie udało się zapisać kategorii");
    }
  };

  const handleDeleteCategory = async () => {
    if (!draftCategory?._id) return;
    if (draftCategory.isDefault) {
      toast.error("Systemowej kategorii nie można usunąć");
      return;
    }
    try {
      await deleteCategory({ id: draftCategory._id });
      toast.success("Kategoria usunięta");
    } catch {
      toast.error("Nie udało się usunąć kategorii");
    }
  };

  const handleAddSubcategory = () => {
    setDraftCategory((current) => current ? {
      ...current,
      subcategories: [
        ...(current.subcategories ?? []),
        { key: "", label: "", description: "", isActive: true },
      ],
    } : current);
  };

  const handleUpdateSubcategory = (index: number, patch: Partial<AdminCategorySubcategory>) => {
    setDraftCategory((current) => {
      if (!current) return current;
      const next = [...(current.subcategories ?? [])];
      next[index] = { ...next[index], ...patch };
      return { ...current, subcategories: next };
    });
  };

  const handleRemoveSubcategory = (index: number) => {
    setDraftCategory((current) => {
      if (!current) return current;
      return {
        ...current,
        subcategories: (current.subcategories ?? []).filter((_, itemIndex) => itemIndex !== index),
      };
    });
  };

  const handleSaveTeam = async () => {
    if (!teamDraft.name.trim()) {
      toast.error("Nazwa drużyny jest wymagana");
      return;
    }
    try {
      await saveTeam({
        id: teamDraft.id,
        name: teamDraft.name.trim(),
        shortName: teamDraft.shortName.trim() || undefined,
        slug: normalizeSlug(teamDraft.slug || teamDraft.name),
        sportType: teamDraft.sportType,
        league: teamDraft.league.trim() || undefined,
        city: teamDraft.city.trim() || undefined,
        stadium: teamDraft.stadium.trim() || undefined,
        website: teamDraft.website.trim() || undefined,
        logo: undefined,
        primaryColor: undefined,
        secondaryColor: undefined,
        founded: undefined,
        isActive: teamDraft.isActive,
      });
      setTeamDraft(createTeamDraft());
      toast.success("Drużyna zapisana");
    } catch {
      toast.error("Nie udało się zapisać drużyny");
    }
  };

  const handleSavePolitician = async () => {
    if (!politicianDraft.fullName.trim()) {
      toast.error("Imię i nazwisko polityka jest wymagane");
      return;
    }
    try {
      await savePolitician({
        id: politicianDraft.id,
        fullName: politicianDraft.fullName.trim(),
        slug: normalizeSlug(politicianDraft.slug || politicianDraft.fullName),
        firstName: politicianDraft.fullName.trim().split(" ")[0] || undefined,
        lastName: politicianDraft.fullName.trim().split(" ").slice(1).join(" ") || undefined,
        party: politicianDraft.party.trim() || undefined,
        position: politicianDraft.position.trim() || undefined,
        photo: politicianDraft.photo.trim() || undefined,
        websiteUrl: politicianDraft.websiteUrl.trim() || undefined,
        facebookUrl: politicianDraft.facebookUrl.trim() || undefined,
        twitterUrl: politicianDraft.twitterUrl.trim() || undefined,
        bio: politicianDraft.bio.trim() || undefined,
        isActive: politicianDraft.isActive,
      });
      setPoliticianDraft(createPoliticianDraft());
      toast.success("Polityk zapisany");
    } catch {
      toast.error("Nie udało się zapisać polityka");
    }
  };

  const handleSavePlayer = async () => {
    if (!playerDraft.fullName.trim()) {
      toast.error("Imię i nazwisko zawodnika jest wymagane");
      return;
    }
    try {
      await savePlayer({
        id: playerDraft.id,
        fullName: playerDraft.fullName.trim(),
        slug: normalizeSlug(playerDraft.slug || playerDraft.fullName),
        teamId: playerDraft.teamId,
        teamName: playerDraft.teamName.trim() || undefined,
        sportType: playerDraft.sportType,
        number: playerDraft.number.trim() || undefined,
        position: playerDraft.position.trim() || undefined,
        photo: playerDraft.photo.trim() || undefined,
        bio: playerDraft.bio.trim() || undefined,
        isActive: playerDraft.isActive,
      });
      setPlayerDraft(createPlayerDraft());
      toast.success("Zawodnik zapisany");
    } catch {
      toast.error("Nie udało się zapisać zawodnika");
    }
  };

  const activeDefinition = draftCategory ? getAdminCategoryDefinition(draftCategory.key) : undefined;
  const isSportCategory = draftCategory?.key === "sport";
  const isPoliticsCategory = draftCategory?.key === "polityka";
  const advancedEntitySections = draftCategory ? ENTITY_SECTION_CONFIG[draftCategory.key] ?? [] : [];

  const handleCreateCategory = () => {
    setActiveCategoryKey("__new__");
    setDraftCategory({
      key: "",
      label: "Nowa kategoria",
      description: "",
      color: "#3b82f6",
      icon: "",
      type: "basic",
      routeSlug: "",
      subcategories: [],
      order: resolvedCategories.length + 1,
      isActive: true,
      isDefault: false,
    });
  };

  const updateEntityDraft = (entityType: string, patch: Partial<CategoryEntityForm>) => {
    setEntityDrafts((current) => ({
      ...current,
      [entityType]: {
        ...(current[entityType] ?? createEntityDraft(entityType)),
        ...patch,
      },
    }));
  };

  const handleSaveEntity = async (entityType: string) => {
    const draft = entityDrafts[entityType] ?? createEntityDraft(entityType);
    if (!draftCategory?.key || !draft.name.trim()) {
      toast.error("Nazwa encji jest wymagana");
      return;
    }
    try {
      await saveCategoryEntity({
        id: draft.id,
        categoryKey: draftCategory.key,
        entityType,
        name: draft.name.trim(),
        slug: normalizeSlug(draft.slug || draft.name),
        description: draft.description.trim() || undefined,
        color: draft.color.trim() || undefined,
        icon: draft.icon.trim() || undefined,
        parentId: draft.parentId,
        externalRef: draft.externalRef.trim() || undefined,
        metadata: draft.metadata.trim() || undefined,
        isActive: draft.isActive,
        order: draft.order || undefined,
      });
      setEntityDrafts((current) => ({ ...current, [entityType]: createEntityDraft(entityType) }));
      toast.success("Encja zapisana");
    } catch {
      toast.error("Nie udało się zapisać encji");
    }
  };

  const handleEditEntity = (entity: CategoryEntityItem) => {
    setEntityDrafts((current) => ({
      ...current,
      [entity.entityType]: {
        id: entity._id,
        entityType: entity.entityType,
        name: entity.name,
        slug: entity.slug,
        description: entity.description ?? "",
        color: entity.color ?? "#0f172a",
        icon: entity.icon ?? "",
        parentId: entity.parentId,
        externalRef: entity.externalRef ?? "",
        metadata: entity.metadata ?? "",
        isActive: entity.isActive !== false,
        order: entity.order ?? 0,
      },
    }));
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <Settings2 className="h-5 w-5 text-primary" />
            Kategorie
          </h2>
          <p className="mt-1 text-sm text-slate-500">Zarządzanie kategoriami podstawowymi i zaawansowanymi oraz ich rozszerzeniami.</p>
        </div>
        {(!categories || categories.length === 0) && (
          <button
            type="button"
            onClick={handleSeedCategories}
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
          >
            Inicjalizuj system
          </button>
        )}
        <button
          type="button"
          onClick={handleCreateCategory}
          className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50"
        >
          + Nowa kategoria
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {resolvedCategories.map((category) => (
          <button
            key={category.key}
            type="button"
            onClick={() => setActiveCategoryKey(category.key)}
            className={`rounded-2xl border px-4 py-2.5 text-sm font-bold transition-all ${
              activeCategoryKey === category.key
                ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>

      {draftCategory && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">
                  {draftCategory.type === "advanced" ? "Kategoria zaawansowana" : "Kategoria podstawowa"}
                </p>
                <h3 className="mt-1 text-lg font-bold text-slate-900">{draftCategory.label}</h3>
                {activeDefinition?.description && <p className="mt-1 text-sm text-slate-500">{activeDefinition.description}</p>}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={handleSaveCategory} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">
                  <Save className="h-4 w-4" />
                  Zapisz kategorię
                </button>
                {!draftCategory.isDefault && draftCategory._id && (
                  <button type="button" onClick={handleDeleteCategory} className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-700">
                    <Trash2 className="h-4 w-4" />
                    Usuń
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-2 text-sm font-semibold text-slate-700">
                <span>Nazwa kategorii</span>
                <input value={draftCategory.label} onChange={(e) => setDraftCategory({ ...draftCategory, label: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/20" />
              </label>
              <label className="space-y-2 text-sm font-semibold text-slate-700">
                <span>Klucz systemowy</span>
                <input value={draftCategory.key} onChange={(e) => setDraftCategory({ ...draftCategory, key: normalizeSlug(e.target.value) })} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/20" />
              </label>
              <label className="space-y-2 text-sm font-semibold text-slate-700">
                <span>Opis</span>
                <input value={draftCategory.description ?? ""} onChange={(e) => setDraftCategory({ ...draftCategory, description: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/20" />
              </label>
              <label className="space-y-2 text-sm font-semibold text-slate-700">
                <span>Route slug</span>
                <input value={draftCategory.routeSlug ?? ""} onChange={(e) => setDraftCategory({ ...draftCategory, routeSlug: normalizeSlug(e.target.value) })} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/20" placeholder={draftCategory.key} />
              </label>
              <label className="space-y-2 text-sm font-semibold text-slate-700">
                <span>Kolor</span>
                <div className="flex items-center gap-3">
                  <input type="color" value={draftCategory.color || "#3b82f6"} onChange={(e) => setDraftCategory({ ...draftCategory, color: e.target.value })} className="h-11 w-14 rounded-lg border border-slate-200" />
                  <input value={draftCategory.color ?? ""} onChange={(e) => setDraftCategory({ ...draftCategory, color: e.target.value })} className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/20" />
                </div>
              </label>
              <label className="space-y-2 text-sm font-semibold text-slate-700">
                <span>Ikona</span>
                <input value={draftCategory.icon ?? ""} onChange={(e) => setDraftCategory({ ...draftCategory, icon: e.target.value })} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/20" placeholder="np. trophy, building, megaphone" />
              </label>
              <div className="flex items-end gap-6 pb-2">
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={draftCategory.isActive} onChange={(e) => setDraftCategory({ ...draftCategory, isActive: e.target.checked })} />
                  Aktywna
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={draftCategory.type === "advanced"} onChange={(e) => setDraftCategory({ ...draftCategory, type: e.target.checked ? "advanced" : "basic" })} />
                  Tryb zaawansowany
                </label>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Podkategorie i słowniki</h3>
                <p className="text-sm text-slate-500">
                  {isSportCategory ? "Dyscypliny i typy materiałów sportowych." : isPoliticsCategory ? "Ugrupowania i segmenty polityczne." : "Słownik pomocniczy dla tej kategorii."}
                </p>
              </div>
              <button type="button" onClick={handleAddSubcategory} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700">
                <Plus className="h-4 w-4" />
                Dodaj pozycję
              </button>
            </div>

            <div className="space-y-3">
              {(draftCategory.subcategories ?? []).map((subcategory, index) => (
                <div key={`${subcategory.key}-${index}`} className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-[1fr_1fr_1.2fr_auto_auto]">
                  <input value={subcategory.label} onChange={(e) => handleUpdateSubcategory(index, { label: e.target.value, key: normalizeSlug(e.target.value) })} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Nazwa" />
                  <input value={subcategory.key} onChange={(e) => handleUpdateSubcategory(index, { key: normalizeSlug(e.target.value) })} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Klucz" />
                  <input value={subcategory.description ?? ""} onChange={(e) => handleUpdateSubcategory(index, { description: e.target.value })} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Opis" />
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <input type="checkbox" checked={subcategory.isActive !== false} onChange={(e) => handleUpdateSubcategory(index, { isActive: e.target.checked })} />
                    Aktywna
                  </label>
                  <button type="button" onClick={() => handleRemoveSubcategory(index)} className="inline-flex items-center justify-center rounded-xl bg-red-50 px-3 py-2 text-red-700">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {(draftCategory.subcategories ?? []).length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
                  Brak zdefiniowanych podkategorii.
                </div>
              )}
            </div>
          </div>

          {isSportCategory && (
            <div className="grid gap-6 xl:grid-cols-2">
              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-blue-600" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Baza drużyn</h3>
                    <p className="text-sm text-slate-500">Drużyny są dostępne później w edytorze artykułów sportowych.</p>
                  </div>
                </div>

                <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
                  <input value={teamDraft.name} onChange={(e) => setTeamDraft((current) => ({ ...current, name: e.target.value, slug: normalizeSlug(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Nazwa drużyny" />
                  <input value={teamDraft.shortName} onChange={(e) => setTeamDraft((current) => ({ ...current, shortName: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Skrót" />
                  <input value={teamDraft.slug} onChange={(e) => setTeamDraft((current) => ({ ...current, slug: normalizeSlug(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Slug" />
                  <select value={teamDraft.sportType} onChange={(e) => setTeamDraft((current) => ({ ...current, sportType: e.target.value as SportTeamForm["sportType"] }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                    <option value="pilka_nozna">Piłka nożna</option>
                    <option value="siatkowka">Siatkówka</option>
                    <option value="zuzel">Żużel</option>
                    <option value="inne">Inne</option>
                  </select>
                  <input value={teamDraft.league} onChange={(e) => setTeamDraft((current) => ({ ...current, league: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Liga" />
                  <input value={teamDraft.city} onChange={(e) => setTeamDraft((current) => ({ ...current, city: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Miasto" />
                  <input value={teamDraft.stadium} onChange={(e) => setTeamDraft((current) => ({ ...current, stadium: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Stadion / obiekt" />
                  <input value={teamDraft.website} onChange={(e) => setTeamDraft((current) => ({ ...current, website: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Strona WWW" />
                  <div className="md:col-span-2 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <input type="checkbox" checked={teamDraft.isActive} onChange={(e) => setTeamDraft((current) => ({ ...current, isActive: e.target.checked }))} />
                      Aktywna
                    </label>
                    <button type="button" onClick={handleSaveTeam} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white">
                      <Check className="h-4 w-4" />
                      Zapisz drużynę
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {(teams ?? []).map((team) => (
                    <div key={team._id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <div>
                        <p className="font-semibold text-slate-900">{team.name}</p>
                        <p className="text-xs text-slate-500">{team.sportType} {team.league ? `• ${team.league}` : ""}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setTeamDraft({ id: team._id, name: team.name, shortName: team.shortName ?? "", slug: team.slug, sportType: team.sportType, league: team.league ?? "", city: team.city ?? "", stadium: team.stadium ?? "", website: team.website ?? "", isActive: team.isActive !== false })} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => void removeTeam({ id: team._id }).then(() => toast.success("Drużyna usunięta")).catch(() => toast.error("Nie udało się usunąć drużyny"))} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-5">
                <div className="mb-4 flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-700" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Baza zawodników</h3>
                    <p className="text-sm text-slate-500">Przygotowana pod składy, relacje meczowe i profile sportowe.</p>
                  </div>
                </div>

                <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
                  <input value={playerDraft.fullName} onChange={(e) => setPlayerDraft((current) => ({ ...current, fullName: e.target.value, slug: normalizeSlug(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Imię i nazwisko" />
                  <input value={playerDraft.slug} onChange={(e) => setPlayerDraft((current) => ({ ...current, slug: normalizeSlug(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Slug" />
                  <select value={playerDraft.teamId ?? ""} onChange={(e) => {
                    const team = teams?.find((item) => item._id === e.target.value);
                    setPlayerDraft((current) => ({
                      ...current,
                      teamId: team?._id,
                      teamName: team?.name ?? "",
                      sportType: team?.sportType ?? current.sportType,
                    }));
                  }} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                    <option value="">Bez przypisania do drużyny</option>
                    {(teams ?? []).map((team) => <option key={team._id} value={team._id}>{team.name}</option>)}
                  </select>
                  <select value={playerDraft.sportType} onChange={(e) => setPlayerDraft((current) => ({ ...current, sportType: e.target.value as SportPlayerForm["sportType"] }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                    <option value="pilka_nozna">Piłka nożna</option>
                    <option value="siatkowka">Siatkówka</option>
                    <option value="zuzel">Żużel</option>
                    <option value="inne">Inne</option>
                  </select>
                  <input value={playerDraft.number} onChange={(e) => setPlayerDraft((current) => ({ ...current, number: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Numer" />
                  <input value={playerDraft.position} onChange={(e) => setPlayerDraft((current) => ({ ...current, position: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Pozycja" />
                  <input value={playerDraft.photo} onChange={(e) => setPlayerDraft((current) => ({ ...current, photo: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 md:col-span-2" placeholder="URL zdjęcia" />
                  <textarea value={playerDraft.bio} onChange={(e) => setPlayerDraft((current) => ({ ...current, bio: e.target.value }))} className="md:col-span-2 min-h-[96px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Krótki bio zawodnika" />
                  <div className="md:col-span-2 flex items-center justify-between">
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <input type="checkbox" checked={playerDraft.isActive} onChange={(e) => setPlayerDraft((current) => ({ ...current, isActive: e.target.checked }))} />
                      Aktywny
                    </label>
                    <button type="button" onClick={handleSavePlayer} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2 text-sm font-bold text-white">
                      <Check className="h-4 w-4" />
                      Zapisz zawodnika
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {(players ?? []).map((player) => (
                    <div key={player._id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <div>
                        <p className="font-semibold text-slate-900">{player.fullName}</p>
                        <p className="text-xs text-slate-500">{player.teamName || "Bez drużyny"} {player.position ? `• ${player.position}` : ""} {player.number ? `• #${player.number}` : ""}</p>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setPlayerDraft({ id: player._id, fullName: player.fullName, slug: player.slug, teamId: player.teamId, teamName: player.teamName ?? "", sportType: player.sportType, number: player.number ?? "", position: player.position ?? "", photo: player.photo ?? "", bio: player.bio ?? "", isActive: player.isActive !== false })} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button type="button" onClick={() => void removePlayer({ id: player._id }).then(() => toast.success("Zawodnik usunięty")).catch(() => toast.error("Nie udało się usunąć zawodnika"))} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {isPoliticsCategory && (
            <div className="rounded-3xl border border-slate-200 bg-white p-5">
              <div className="mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-slate-700" />
                <div>
                  <h3 className="text-base font-bold text-slate-900">Baza polityków</h3>
                  <p className="text-sm text-slate-500">Politycy będą dostępni do przypinania bezpośrednio w artykułach politycznych.</p>
                </div>
              </div>

              <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
                <input value={politicianDraft.fullName} onChange={(e) => setPoliticianDraft((current) => ({ ...current, fullName: e.target.value, slug: normalizeSlug(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Imię i nazwisko" />
                <input value={politicianDraft.slug} onChange={(e) => setPoliticianDraft((current) => ({ ...current, slug: normalizeSlug(e.target.value) }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Slug" />
                <input value={politicianDraft.party} onChange={(e) => setPoliticianDraft((current) => ({ ...current, party: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Ugrupowanie" />
                <input value={politicianDraft.position} onChange={(e) => setPoliticianDraft((current) => ({ ...current, position: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Funkcja / stanowisko" />
                <input value={politicianDraft.photo} onChange={(e) => setPoliticianDraft((current) => ({ ...current, photo: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="URL zdjęcia" />
                <input value={politicianDraft.websiteUrl} onChange={(e) => setPoliticianDraft((current) => ({ ...current, websiteUrl: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Strona WWW" />
                <input value={politicianDraft.facebookUrl} onChange={(e) => setPoliticianDraft((current) => ({ ...current, facebookUrl: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Facebook URL" />
                <input value={politicianDraft.twitterUrl} onChange={(e) => setPoliticianDraft((current) => ({ ...current, twitterUrl: e.target.value }))} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Twitter / X URL" />
                <textarea value={politicianDraft.bio} onChange={(e) => setPoliticianDraft((current) => ({ ...current, bio: e.target.value }))} className="md:col-span-2 min-h-[96px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Krótki bio" />
                <div className="md:col-span-2 flex items-center justify-between">
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <input type="checkbox" checked={politicianDraft.isActive} onChange={(e) => setPoliticianDraft((current) => ({ ...current, isActive: e.target.checked }))} />
                    Aktywny
                  </label>
                  <button type="button" onClick={handleSavePolitician} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">
                    <Shield className="h-4 w-4" />
                    Zapisz polityka
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-2">
                {(politicians ?? []).map((politician) => (
                  <div key={politician._id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                    <div>
                      <p className="font-semibold text-slate-900">{politician.fullName}</p>
                      <p className="text-xs text-slate-500">{politician.party || "Brak ugrupowania"} {politician.position ? `• ${politician.position}` : ""}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setPoliticianDraft({ id: politician._id, fullName: politician.fullName, slug: politician.slug, party: politician.party ?? "", position: politician.position ?? "", photo: politician.photo ?? "", websiteUrl: politician.websiteUrl ?? "", facebookUrl: politician.facebookUrl ?? "", twitterUrl: politician.twitterUrl ?? "", bio: politician.bio ?? "", isActive: politician.isActive !== false })} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => void removePolitician({ id: politician._id }).then(() => toast.success("Polityk usunięty")).catch(() => toast.error("Nie udało się usunąć polityka"))} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {draftCategory?.type === "advanced" && advancedEntitySections.length > 0 && (
            <div className="space-y-6">
              {advancedEntitySections.map((section) => {
                const draft = entityDrafts[section.type] ?? createEntityDraft(section.type);
                const items = (categoryEntities ?? []).filter((entity) => entity.entityType === section.type);
                const parentOptions = (categoryEntities ?? []).filter((entity) => entity.entityType !== section.type || section.supportsParent);
                return (
                  <div key={section.type} className="rounded-3xl border border-slate-200 bg-white p-5">
                    <div className="mb-4">
                      <h3 className="text-base font-bold text-slate-900">{section.label}</h3>
                      <p className="text-sm text-slate-500">{section.description}</p>
                    </div>

                    <div className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
                      <input value={draft.name} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, name: e.target.value, slug: normalizeSlug(e.target.value) })} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder={`Nazwa: ${section.label}`} />
                      <input value={draft.slug} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, slug: normalizeSlug(e.target.value) })} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Slug" />
                      <input value={draft.icon} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, icon: e.target.value })} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Ikona" />
                      <div className="flex items-center gap-3">
                        <input type="color" value={draft.color || "#0f172a"} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, color: e.target.value })} className="h-11 w-14 rounded-lg border border-slate-200" />
                        <input value={draft.color} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, color: e.target.value })} className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="#0f172a" />
                      </div>
                      <input value={draft.externalRef} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, externalRef: e.target.value })} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="External ref / kod" />
                      <input value={String(draft.order)} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, order: Number(e.target.value) || 0 })} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20" placeholder="Kolejność" />
                      {section.supportsParent && (
                        <select value={draft.parentId ?? ""} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, parentId: (e.target.value || undefined) as Id<"category_entities"> | undefined })} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                          <option value="">Bez powiązania nadrzędnego</option>
                          {parentOptions.map((entity) => (
                            <option key={entity._id} value={entity._id}>
                              {entity.name} ({entity.entityType})
                            </option>
                          ))}
                        </select>
                      )}
                      <textarea value={draft.description} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, description: e.target.value })} className="min-h-[92px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 md:col-span-2" placeholder="Opis encji" />
                      <textarea value={draft.metadata} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, metadata: e.target.value })} className="min-h-[92px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/20 md:col-span-2" placeholder="Dodatkowe metadane JSON / notatki redakcyjne" />
                      <div className="md:col-span-2 flex items-center justify-between">
                        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                          <input type="checkbox" checked={draft.isActive} onChange={(e) => updateEntityDraft(section.type, { entityType: section.type, isActive: e.target.checked })} />
                          Aktywna
                        </label>
                        <button type="button" onClick={() => void handleSaveEntity(section.type)} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">
                          <Check className="h-4 w-4" />
                          Zapisz encję
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2">
                      {items.length === 0 && (
                        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
                          Brak wpisów w sekcji {section.label.toLowerCase()}.
                        </div>
                      )}
                      {items.map((entity) => (
                        <div key={entity._id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900">{entity.name}</p>
                            <p className="truncate text-xs text-slate-500">
                              {entity.slug}
                              {entity.externalRef ? ` • ${entity.externalRef}` : ""}
                              {entity.parentId ? " • powiązanie nadrzędne" : ""}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button type="button" onClick={() => handleEditEntity(entity)} className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700">
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button type="button" onClick={() => void removeCategoryEntity({ id: entity._id }).then(() => toast.success("Encja usunięta")).catch(() => toast.error("Nie udało się usunąć encji"))} className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
